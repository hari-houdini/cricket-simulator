//! The lobby: one season from joining, through the franchise claims, the auction, the league and
//! the playoffs (GLOSSARY.md, Lobby; docs/game-design.md sections 2 to 5).
//!
//! The lobby is pure state. Time and seed data come in as arguments, and the caller (the
//! Durable Object in `cricket-worker`) decides when to call `tick` and `advance_clock`.

use std::collections::BTreeSet;

use serde::{Deserialize, Serialize};

use crate::auction::{Auction, AuctionError, LotOutcome, OwnerSeat, SeatStatus, lot_order};
use crate::match_log::{MatchReplay, replay_match};
use crate::match_simulator::{MatchKind, MatchOutcome, ModifierConfig, Side};
use crate::models::Player;
use crate::playoffs::{FINAL_ROUND, PlayoffBracket, PlayoffError};
use crate::schedule::{Fixture, ScheduleError, lobby_schedule};
use crate::seed::{GameRng, seed_from};
use crate::squad::{SQUAD_SIZE, SquadError, validate_starting_xi};
use crate::standings::{FranchiseRecord, league_table};
use crate::system_squad::{
    SystemSquadError, fill_system_squad, random_legal_xi, strongest_legal_xi,
};

/// Rounds in the league phase.
const LEAGUE_ROUNDS: u32 = 14;

/// The most guests a lobby holds, one per IPL franchise.
pub const MAX_OWNERS: usize = 10;

/// The gap between two steps of the season, in milliseconds. Every guest sees the same pace, since
/// the clock is kept on the server (ADR 0008).
pub const MATCH_INTERVAL_MS: u64 = 1500;

/// How long owners have to lock a starting XI, in milliseconds: 2 minutes (ADR 0012).
pub const XI_SELECTION_MS: u64 = 120_000;

/// Where the lobby is in the season (ARCHITECTURE.md, Lobby).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Phase {
    /// Guests are joining and claiming franchises. The auction has not started.
    Waiting,
    /// The live auction is running, or has finished and the season is being set up.
    Auction,
    /// The last lot is sold. Every guest waits here until the admin opens XI selection.
    #[serde(rename = "auction-ended")]
    AuctionEnded,
    /// The admin has opened XI selection: every owner picks and locks a starting XI. Ends when every
    /// owner has locked, or at the deadline, when the game fills the XIs that are not locked.
    #[serde(rename = "xi-selection")]
    XiSelection,
    /// Every XI is locked. Every guest waits here until the admin starts the season.
    #[serde(rename = "xis-locked")]
    XisLocked,
    /// The league is being played round by round.
    League,
    /// The last league match is played and the playoff bracket is set. Every guest waits here until
    /// the admin starts the playoffs.
    #[serde(rename = "league-ended")]
    LeagueEnded,
    /// The playoff bracket is being played.
    Playoffs,
    /// The Final is played and the season is over.
    Complete,
}

/// A guest in the lobby, whether or not they have claimed a franchise yet.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Member {
    /// The guest.
    pub guest_id: String,
    /// The name shown in the lobby.
    pub display_name: String,
}

/// A guest's claim on a franchise (GLOSSARY.md, Owner).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Claim {
    /// The guest.
    pub guest_id: String,
    /// The franchise they claimed.
    pub franchise_id: String,
}

/// A starting XI and its leadership, in batting order.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StartingXi {
    /// The 11 player IDs, batting order first.
    pub player_ids: Vec<String>,
    /// The captain, who earns 1.5x fantasy points.
    pub captain_id: String,
    /// The vice-captain, who earns 1.25x fantasy points.
    pub vice_captain_id: String,
    /// The 12th player, from the squad and outside the XI. Stored and shown; the simulator does not
    /// use it yet (docs/game-design.md, Open Item 10).
    #[serde(default)]
    pub impact_player_id: Option<String>,
}

/// One franchise's squad at the end of the auction.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SquadEntry {
    /// The franchise.
    pub franchise_id: String,
    /// The owner, or `None` for a system squad.
    pub owner_guest_id: Option<String>,
    /// The 15 drafted players.
    pub players: Vec<Player>,
    /// The XI, once chosen. Owners choose theirs; system squads get the strongest legal XI.
    pub starting_xi: Option<StartingXi>,
    /// Whether the one free substitution has been spent (docs/game-design.md section 4).
    pub substitution_used: bool,
    /// Whether the XI is locked in XI selection. System squads start locked.
    #[serde(default)]
    pub xi_locked: bool,
}

/// Why a substitution was refused. The reasons match `SubstitutionBlock` in the frontend.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SubstitutionError {
    /// The season has not started, so there is no first match to come after.
    NotYetPlayed,
    /// The owner has not started a substitution, so there is nothing to confirm.
    NotInProgress,
    /// The owner has already used the free substitution.
    AlreadyUsed,
    /// The owner has no starting XI to substitute from.
    NoStartingXi,
    /// The player leaving is not in the starting XI.
    OutNotInXi,
    /// The captain and vice-captain cannot be substituted out.
    CaptainOrViceCaptain,
    /// The player coming in is not in the squad.
    InNotInSquad,
    /// The player coming in is already in the starting XI.
    InAlreadyInXi,
    /// The XI after the swap breaks a squad rule.
    Xi(SquadError),
}

/// Why a lobby action was refused.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum LobbyError {
    /// The action is not allowed in the current phase.
    WrongPhase { phase: Phase },
    /// The franchise is not in this lobby.
    UnknownFranchise(String),
    /// Another guest already owns the franchise.
    FranchiseTaken(String),
    /// The guest has not joined this lobby.
    NotAMember(String),
    /// The lobby already holds {@link MAX_OWNERS} guests.
    LobbyFull,
    /// The auction cannot start with no guests.
    NoOwners,
    /// These guests have not claimed a franchise, so the auction cannot start.
    UnclaimedOwners(Vec<String>),
    /// The guest does not own a franchise in this lobby.
    NotAnOwner(String),
    /// The starting XI breaks a squad rule.
    InvalidXi(SquadError),
    /// The XI is locked because the league has started.
    XiLocked,
    /// These franchises have no starting XI yet.
    XiMissing(Vec<String>),
    /// The free substitution was refused.
    Substitution(SubstitutionError),
    /// A substitution is in progress, so the sim waits until it is confirmed or cancelled.
    SimPaused,
    /// Only the lobby admin, the first guest to join, can move the lobby to its next phase.
    NotAdmin(String),
    /// The auction refused the action.
    Auction(AuctionError),
    /// The league schedule could not be built from the template.
    Schedule(ScheduleError),
    /// A system squad could not be filled from the pool.
    SystemSquad(SystemSquadError),
    /// The playoff bracket refused the action.
    Playoff(PlayoffError),
}

/// One lobby: its members, claims, auction, squads, league and playoffs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Lobby {
    /// The lobby identifier, which is its shareable code. Part of every seed.
    pub id: String,
    /// The name the creator gave the lobby.
    pub name: String,
    /// The seed data version the lobby was created with (GLOSSARY.md, Seed file).
    pub seed_version: String,
    franchise_ids: Vec<String>,
    template: Vec<Fixture>,
    members: Vec<Member>,
    claims: Vec<Claim>,
    connected: BTreeSet<String>,
    phase: Phase,
    auction: Option<Auction>,
    squads: Vec<SquadEntry>,
    schedule: Vec<Fixture>,
    league: Vec<MatchOutcome>,
    bracket: Option<PlayoffBracket>,
    /// Owners whose substitution is in progress. The sim is paused while this is not empty.
    #[serde(default)]
    substituting: BTreeSet<String>,
    /// Owners voting to skip the rest of the league. Votes from disconnected owners do not count.
    #[serde(default)]
    skip_votes: BTreeSet<String>,
    /// Every substitution made, in order.
    #[serde(default)]
    substitutions: Vec<SubstitutionRecord>,
    /// How many matches had been played when the league was skipped, or `None` if it was not.
    #[serde(default)]
    skipped_after: Option<u32>,
    /// When the next step of the season is due, in milliseconds, or `None` until the clock starts.
    #[serde(default)]
    next_match_at_ms: Option<u64>,
    /// When the current pause began, so the clock can stand still for its length.
    #[serde(default)]
    paused_at_ms: Option<u64>,
    /// When XI selection ends, in milliseconds. `None` until the auction has ended.
    #[serde(default)]
    xi_deadline_ms: Option<u64>,
}

/// A substitution as the season keeps it: who came off, who came on, and where in the season it
/// happened, so a view can rebuild the XI at any earlier point.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubstitutionRecord {
    /// The owner who made the swap.
    pub guest_id: String,
    /// The XI player who left.
    pub out_id: String,
    /// The squad player who came in.
    pub in_id: String,
    /// How many matches, league then playoffs, had been played when the swap was confirmed.
    pub matches_played: u32,
}

impl Lobby {
    /// Creates a lobby in the waiting phase.
    ///
    /// @param id - The lobby identifier, which is its code.
    /// @param name - The lobby's name.
    /// @param seed_version - The seed data version to record.
    /// @param franchise_ids - The franchises in the lobby, normally all 10.
    /// @param template - The league fixtures every lobby shuffles its own schedule from.
    /// @returns A lobby waiting for guests to join and claim franchises.
    pub fn new(
        id: &str,
        name: &str,
        seed_version: &str,
        franchise_ids: Vec<String>,
        template: Vec<Fixture>,
    ) -> Self {
        Self {
            id: id.to_string(),
            name: name.to_string(),
            seed_version: seed_version.to_string(),
            franchise_ids,
            template,
            members: Vec::new(),
            claims: Vec::new(),
            connected: BTreeSet::new(),
            phase: Phase::Waiting,
            auction: None,
            squads: Vec::new(),
            schedule: Vec::new(),
            league: Vec::new(),
            bracket: None,
            substituting: BTreeSet::new(),
            skip_votes: BTreeSet::new(),
            substitutions: Vec::new(),
            skipped_after: None,
            next_match_at_ms: None,
            paused_at_ms: None,
            xi_deadline_ms: None,
        }
    }

    /// The current phase.
    ///
    /// @returns The phase.
    pub fn phase(&self) -> Phase {
        self.phase
    }

    /// The guests in the lobby, in the order they joined.
    ///
    /// @returns Every member.
    pub fn members(&self) -> &[Member] {
        &self.members
    }

    /// The owners' claims.
    ///
    /// @returns Every claim, in the order guests claimed.
    pub fn claims(&self) -> &[Claim] {
        &self.claims
    }

    /// The auction, once started.
    ///
    /// @returns The auction, or `None` before the lobby starts it.
    pub fn auction(&self) -> Option<&Auction> {
        self.auction.as_ref()
    }

    /// Every franchise's squad, available once the auction is over.
    ///
    /// @returns The squads, one per franchise, or an empty list before the auction ends.
    pub fn squads(&self) -> &[SquadEntry] {
        &self.squads
    }

    /// The league schedule, built when the auction ends.
    ///
    /// @returns Every league fixture, or an empty list before the auction ends.
    pub fn schedule(&self) -> &[Fixture] {
        &self.schedule
    }

    /// Every league match played so far.
    ///
    /// @returns The league matches in play order.
    pub fn league(&self) -> &[MatchOutcome] {
        &self.league
    }

    /// The playoff bracket, once the league is over.
    ///
    /// @returns The bracket, or `None` before the playoffs.
    pub fn bracket(&self) -> Option<&PlayoffBracket> {
        self.bracket.as_ref()
    }

    /// Every played match, league then playoffs. Awards are computed from these.
    ///
    /// @returns Cloned matches in play order.
    pub fn played_matches(&self) -> Vec<MatchOutcome> {
        let mut matches = self.league.clone();
        if let Some(bracket) = &self.bracket {
            matches.extend(bracket.matches().iter().cloned());
        }
        matches
    }

    /// The league table so far.
    ///
    /// @returns The table, best first.
    pub fn table(&self) -> Vec<FranchiseRecord> {
        league_table(&self.franchise_ids, &self.league)
    }

    /// The champion, once the Final is played.
    ///
    /// @returns The winning franchise, or `None` before the Final.
    pub fn champion(&self) -> Option<&str> {
        self.bracket.as_ref().and_then(PlayoffBracket::champion)
    }

    /// The season's round, as the frontend shows it: 0 before the first match, then the last
    /// league round played, then the playoff rounds, and 18 once the season is over.
    ///
    /// @returns The round number.
    pub fn round(&self) -> u32 {
        match self.phase {
            Phase::Waiting
            | Phase::Auction
            | Phase::AuctionEnded
            | Phase::XiSelection
            | Phase::XisLocked => 0,
            Phase::League | Phase::LeagueEnded => {
                self.league.last().map_or(0, |played| played.round)
            }
            Phase::Playoffs => {
                LEAGUE_ROUNDS
                    + self
                        .bracket
                        .as_ref()
                        .map_or(0, |bracket| bracket.matches().len() as u32)
            }
            Phase::Complete => FINAL_ROUND,
        }
    }

    /// Reports whether a guest is in the lobby.
    ///
    /// @param guest_id - The guest.
    /// @returns `true` when the guest has joined.
    pub fn is_member(&self, guest_id: &str) -> bool {
        self.members
            .iter()
            .any(|member| member.guest_id == guest_id)
    }

    /// Reports whether a guest owns a franchise in this lobby.
    ///
    /// @param guest_id - The guest.
    /// @returns `true` when the guest has claimed a franchise.
    pub fn is_owner(&self, guest_id: &str) -> bool {
        self.claims.iter().any(|claim| claim.guest_id == guest_id)
    }

    /// Adds a guest to the lobby. Joining again is a no-op.
    ///
    /// @param guest_id - The guest joining.
    /// @param display_name - The name the guest shows.
    /// @returns `Ok(())` when the guest is in the lobby.
    /// @throws Returns a {@link LobbyError} if the lobby has started or already holds {@link MAX_OWNERS} guests.
    pub fn join(&mut self, guest_id: &str, display_name: &str) -> Result<(), LobbyError> {
        self.require_phase(Phase::Waiting)?;
        if self.is_member(guest_id) {
            return Ok(());
        }
        if self.members.len() >= MAX_OWNERS {
            return Err(LobbyError::LobbyFull);
        }
        self.members.push(Member {
            guest_id: guest_id.to_string(),
            display_name: display_name.to_string(),
        });
        self.connected.insert(guest_id.to_string());
        Ok(())
    }

    /// Records a guest's claim on a franchise. Claiming the franchise they already hold is a
    /// no-op, and claiming a free one replaces their current claim.
    ///
    /// @param guest_id - The guest claiming.
    /// @param franchise_id - The franchise to claim.
    /// @returns `Ok(())` when the claim is recorded.
    /// @throws Returns a {@link LobbyError} if the phase is wrong, the franchise is unknown or taken, or the guest has not joined.
    pub fn claim_franchise(
        &mut self,
        guest_id: &str,
        franchise_id: &str,
    ) -> Result<(), LobbyError> {
        self.require_phase(Phase::Waiting)?;
        if !self.is_member(guest_id) {
            return Err(LobbyError::NotAMember(guest_id.to_string()));
        }
        if !self.franchise_ids.iter().any(|id| id == franchise_id) {
            return Err(LobbyError::UnknownFranchise(franchise_id.to_string()));
        }
        if self
            .claims
            .iter()
            .any(|claim| claim.guest_id == guest_id && claim.franchise_id == franchise_id)
        {
            return Ok(());
        }
        if self
            .claims
            .iter()
            .any(|claim| claim.franchise_id == franchise_id)
        {
            return Err(LobbyError::FranchiseTaken(franchise_id.to_string()));
        }
        self.claims.retain(|claim| claim.guest_id != guest_id);
        self.claims.push(Claim {
            guest_id: guest_id.to_string(),
            franchise_id: franchise_id.to_string(),
        });
        Ok(())
    }

    /// Records whether a guest is connected. A disconnected owner is passed on each lot
    /// (docs/game-design.md section 14, open item 6, decided in grilling).
    ///
    /// @param guest_id - The guest.
    /// @param connected - `true` when the guest is connected.
    /// @returns The closed lots from any passes this change caused.
    /// @throws Returns a {@link LobbyError} if an auto-pass is refused by the auction.
    pub fn set_connected(
        &mut self,
        guest_id: &str,
        connected: bool,
    ) -> Result<Vec<LotOutcome>, LobbyError> {
        if connected {
            self.connected.insert(guest_id.to_string());
            Ok(Vec::new())
        } else {
            self.connected.remove(guest_id);
            // A disconnect cancels the owner's open substitution without using it up, so the
            // sim is not left paused on someone who cannot confirm it.
            self.substituting.remove(guest_id);
            self.settle_disconnected(0)
        }
    }

    /// Starts the auction with the player pool. Every guest must have claimed a franchise.
    ///
    /// @param players - The player pool, from the seed file.
    /// @param at_ms - The time the first lot opens, in milliseconds.
    /// @returns The lots closed by disconnect passes (usually none).
    /// @throws Returns a {@link LobbyError} if the lobby is not waiting, has no guests, or a guest has no franchise.
    pub fn start_auction(
        &mut self,
        players: Vec<Player>,
        at_ms: u64,
    ) -> Result<Vec<LotOutcome>, LobbyError> {
        self.require_phase(Phase::Waiting)?;
        if self.members.is_empty() {
            return Err(LobbyError::NoOwners);
        }
        let unclaimed: Vec<String> = self
            .members
            .iter()
            .filter(|member| !self.is_owner(&member.guest_id))
            .map(|member| member.guest_id.clone())
            .collect();
        if !unclaimed.is_empty() {
            return Err(LobbyError::UnclaimedOwners(unclaimed));
        }
        let seats: Vec<OwnerSeat> = self
            .claims
            .iter()
            .map(|claim| OwnerSeat {
                guest_id: claim.guest_id.clone(),
                franchise_id: claim.franchise_id.clone(),
            })
            .collect();
        let mut auction = Auction::new(&seats, lot_order(players, &self.id));
        auction.start(at_ms);
        self.auction = Some(auction);
        self.phase = Phase::Auction;
        let closed = self.settle_disconnected(at_ms)?;
        self.finish_auction_if_complete()?;
        Ok(closed)
    }

    /// Places a bid on the open lot.
    ///
    /// @param guest_id - The bidding owner.
    /// @param amount - The bid in lakhs.
    /// @param at_ms - The time of the bid.
    /// @returns `Ok(())` when the bid is accepted.
    /// @throws Returns a {@link LobbyError} if no auction is running or the auction refuses the bid.
    pub fn place_bid(&mut self, guest_id: &str, amount: u32, at_ms: u64) -> Result<(), LobbyError> {
        let auction = self.running_auction()?;
        auction
            .place_bid(guest_id, amount, at_ms)
            .map_err(LobbyError::Auction)?;
        self.finish_auction_if_complete()
    }

    /// Passes on the open lot.
    ///
    /// @param guest_id - The passing owner.
    /// @param at_ms - The time of the pass.
    /// @returns Every lot closed by this pass and any disconnect passes it caused.
    /// @throws Returns a {@link LobbyError} if no auction is running or the auction refuses the pass.
    pub fn pass_lot(&mut self, guest_id: &str, at_ms: u64) -> Result<Vec<LotOutcome>, LobbyError> {
        let auction = self.running_auction()?;
        let mut closed = Vec::new();
        if let Some(outcome) = auction
            .pass_lot(guest_id, at_ms)
            .map_err(LobbyError::Auction)?
        {
            closed.push(outcome);
        }
        closed.extend(self.settle_disconnected(at_ms)?);
        self.finish_auction_if_complete()?;
        Ok(closed)
    }

    /// Advances the auction clock. Closes at most one lot whose timer has run out.
    ///
    /// @param at_ms - The current time.
    /// @returns The lots closed by this tick, including any disconnect passes.
    /// @throws Returns a {@link LobbyError} if no auction is running.
    pub fn tick(&mut self, at_ms: u64) -> Result<Vec<LotOutcome>, LobbyError> {
        let auction = self.running_auction()?;
        let mut closed = Vec::new();
        if let Some(outcome) = auction.tick(at_ms) {
            closed.push(outcome);
        }
        closed.extend(self.settle_disconnected(at_ms)?);
        self.finish_auction_if_complete()?;
        Ok(closed)
    }

    /// Sets an owner's starting XI. The XI can change until the first league match.
    ///
    /// @param guest_id - The owner.
    /// @param player_ids - The 11 player IDs in batting order.
    /// @param captain_id - The captain, from the XI.
    /// @param vice_captain_id - The vice-captain, from the XI and not the captain.
    /// @param impact_player_id - The 12th player, if named. Kept only if from the squad and outside the XI.
    /// @returns `Ok(())` when the XI is saved.
    /// @throws Returns a {@link LobbyError} if the XI is locked, the guest is not an owner, or the XI is illegal.
    pub fn set_starting_xi(
        &mut self,
        guest_id: &str,
        player_ids: Vec<String>,
        captain_id: &str,
        vice_captain_id: &str,
        impact_player_id: Option<&str>,
    ) -> Result<(), LobbyError> {
        self.require_squads_phase()?;
        let selecting = matches!(self.phase, Phase::XiSelection | Phase::XisLocked);
        let entry = self.owner_entry_mut(guest_id)?;
        if selecting && entry.xi_locked {
            return Err(LobbyError::XiLocked);
        }
        validate_starting_xi(&entry.players, &player_ids, captain_id, vice_captain_id)
            .map_err(LobbyError::InvalidXi)?;
        let impact_player_id = impact_player_id
            .filter(|id| {
                entry.players.iter().any(|player| player.id == *id)
                    && !player_ids.iter().any(|in_xi| in_xi == id)
            })
            .map(str::to_string);
        entry.starting_xi = Some(StartingXi {
            player_ids,
            captain_id: captain_id.to_string(),
            vice_captain_id: vice_captain_id.to_string(),
            impact_player_id,
        });
        entry.xi_locked = true;
        self.settle_xi_selection(0);
        Ok(())
    }

    /// Opens the owner's free substitution and pauses the sim for every guest until it is confirmed
    /// or cancelled. Allowed once, after the first league match. Opening it again is a no-op.
    ///
    /// @param guest_id - The owner.
    /// @returns `Ok(())` when the sim is paused for this substitution.
    /// @throws Returns a {@link LobbyError} if the season is not running, the guest is not an owner, or the substitution is already used or cannot be made.
    pub fn begin_substitution(&mut self, guest_id: &str) -> Result<(), LobbyError> {
        match self.phase {
            Phase::League | Phase::Playoffs => {}
            phase => return Err(LobbyError::WrongPhase { phase }),
        }
        let played = !self.league.is_empty();
        let entry = self.owner_entry_mut(guest_id)?;
        if !played {
            return Err(LobbyError::Substitution(SubstitutionError::NotYetPlayed));
        }
        if entry.substitution_used {
            return Err(LobbyError::Substitution(SubstitutionError::AlreadyUsed));
        }
        if entry.starting_xi.is_none() {
            return Err(LobbyError::Substitution(SubstitutionError::NoStartingXi));
        }
        self.substituting.insert(guest_id.to_string());
        Ok(())
    }

    /// Cancels an open substitution. The substitution is not used up, and the sim resumes once no
    /// other substitution is open.
    ///
    /// @param guest_id - The owner.
    pub fn cancel_substitution(&mut self, guest_id: &str) {
        self.substituting.remove(guest_id);
    }

    /// Makes the owner's one free substitution: `out_id` leaves the XI for `in_id`, in the same
    /// batting place. The owner must have opened it with {@link Self::begin_substitution}. It is
    /// allowed once, and never for the captain or vice-captain. Confirming it resumes the sim once
    /// no other substitution is open.
    ///
    /// @param guest_id - The owner.
    /// @param out_id - The XI player leaving.
    /// @param in_id - The squad player coming in.
    /// @returns `Ok(())` when the swap is made.
    /// @throws Returns a {@link LobbyError} if the guest is not an owner or the swap is refused.
    pub fn substitute(
        &mut self,
        guest_id: &str,
        out_id: &str,
        in_id: &str,
    ) -> Result<(), LobbyError> {
        let in_progress = self.substituting.contains(guest_id);
        let played = !self.league.is_empty();
        let matches_played = self.matches_played();
        let entry = self.owner_entry_mut(guest_id)?;
        let refuse = |reason: SubstitutionError| LobbyError::Substitution(reason);
        if !in_progress {
            return Err(refuse(SubstitutionError::NotInProgress));
        }
        if !played {
            return Err(refuse(SubstitutionError::NotYetPlayed));
        }
        if entry.substitution_used {
            return Err(refuse(SubstitutionError::AlreadyUsed));
        }
        let xi = entry
            .starting_xi
            .as_ref()
            .ok_or_else(|| refuse(SubstitutionError::NoStartingXi))?;
        let position = xi
            .player_ids
            .iter()
            .position(|id| id == out_id)
            .ok_or_else(|| refuse(SubstitutionError::OutNotInXi))?;
        if out_id == xi.captain_id || out_id == xi.vice_captain_id {
            return Err(refuse(SubstitutionError::CaptainOrViceCaptain));
        }
        if !entry.players.iter().any(|player| player.id == in_id) {
            return Err(refuse(SubstitutionError::InNotInSquad));
        }
        if xi.player_ids.iter().any(|id| id == in_id) {
            return Err(refuse(SubstitutionError::InAlreadyInXi));
        }

        let mut player_ids = xi.player_ids.clone();
        player_ids[position] = in_id.to_string();
        let captain_id = xi.captain_id.clone();
        let vice_captain_id = xi.vice_captain_id.clone();
        validate_starting_xi(&entry.players, &player_ids, &captain_id, &vice_captain_id)
            .map_err(|error| refuse(SubstitutionError::Xi(error)))?;
        entry.starting_xi = Some(StartingXi {
            player_ids,
            captain_id,
            vice_captain_id,
            impact_player_id: xi.impact_player_id.clone(),
        });
        entry.substitution_used = true;
        self.substituting.remove(guest_id);
        self.substitutions.push(SubstitutionRecord {
            guest_id: guest_id.to_string(),
            out_id: out_id.to_string(),
            in_id: in_id.to_string(),
            matches_played,
        });
        Ok(())
    }

    /// Every substitution made, in order.
    ///
    /// @returns The substitution records.
    pub fn substitutions(&self) -> &[SubstitutionRecord] {
        &self.substitutions
    }

    /// How many matches had been played when the league was skipped.
    ///
    /// @returns The match count at the skip, or `None` if the league was not skipped.
    pub fn skipped_after(&self) -> Option<u32> {
        self.skipped_after
    }

    /// How many matches have been played, league then playoffs.
    ///
    /// @returns The count of played matches.
    pub fn matches_played(&self) -> u32 {
        (self.league.len()
            + self
                .bracket
                .as_ref()
                .map_or(0, |bracket| bracket.matches().len())) as u32
    }

    /// Reports whether a substitution is open, which pauses the sim for every guest.
    ///
    /// @returns `true` while at least one owner is substituting.
    pub fn sim_paused(&self) -> bool {
        !self.substituting.is_empty()
    }

    /// The owners with a substitution open, in guest-ID order.
    ///
    /// @returns The guest IDs.
    pub fn substituting_guests(&self) -> impl Iterator<Item = &str> {
        self.substituting.iter().map(String::as_str)
    }

    /// Records or withdraws an owner's vote to skip the rest of the league. Votes can change until
    /// the skip happens. The skip is applied the next time the season clock is brought up to date
    /// (see {@link Self::advance_clock}).
    ///
    /// @param guest_id - The owner.
    /// @param vote - `true` to vote for the skip, `false` to withdraw the vote.
    /// @returns `Ok(())` when the vote is recorded.
    /// @throws Returns a {@link LobbyError} if the league is not running or the guest is not an owner.
    pub fn set_skip_vote(&mut self, guest_id: &str, vote: bool) -> Result<(), LobbyError> {
        match self.phase {
            Phase::League => {}
            phase => return Err(LobbyError::WrongPhase { phase }),
        }
        if !self.is_owner(guest_id) {
            return Err(LobbyError::NotAnOwner(guest_id.to_string()));
        }
        if vote {
            self.skip_votes.insert(guest_id.to_string());
        } else {
            self.skip_votes.remove(guest_id);
        }
        Ok(())
    }

    /// The owners voting to skip, who are connected, in guest-ID order.
    ///
    /// @returns The guest IDs of the counted votes.
    pub fn skip_voters(&self) -> Vec<String> {
        self.skip_votes
            .iter()
            .filter(|guest_id| self.connected.contains(*guest_id))
            .cloned()
            .collect()
    }

    /// The number of connected owners who must vote to skip: strictly more than half of the
    /// owners in the lobby.
    ///
    /// @returns The threshold.
    pub fn skip_threshold(&self) -> usize {
        self.claims.len() / 2 + 1
    }

    /// Reports whether the skip vote has passed.
    ///
    /// @returns `true` once enough connected owners have voted to skip.
    pub fn skip_passed(&self) -> bool {
        self.skip_voters().len() >= self.skip_threshold()
    }

    /// When the next step of the season is due.
    ///
    /// @returns The due time in milliseconds, or `None` until the season clock has started.
    pub fn next_match_at_ms(&self) -> Option<u64> {
        self.next_match_at_ms
    }

    /// Brings the season clock up to `now_ms`. At most one step is played per call, the one that is
    /// due, so the season moves only while someone reads it and a long idle gap does not play a
    /// burst of matches. A passed skip vote is played at once. The clock stands still while a
    /// substitution is open (ADR 0008).
    ///
    /// @param now_ms - The current time.
    /// @param config - The ball model parameters.
    /// @returns The matches played by this call, which is empty unless a step was due.
    /// @throws Returns a {@link LobbyError} if the due step cannot be played, such as an owner with no legal XI.
    pub fn advance_clock(
        &mut self,
        now_ms: u64,
        config: &ModifierConfig,
    ) -> Result<Vec<MatchOutcome>, LobbyError> {
        self.settle_xi_selection(now_ms);
        self.sync_pause(now_ms);
        if self.sim_paused() || !matches!(self.phase, Phase::League | Phase::Playoffs) {
            return Ok(Vec::new());
        }
        let Some(due) = self.next_match_at_ms else {
            // The first step waits one interval after the season begins, so the sim visibly starts.
            self.next_match_at_ms = Some(now_ms + MATCH_INTERVAL_MS);
            return Ok(Vec::new());
        };
        let skip_passed = self.phase == Phase::League && self.skip_passed();
        if now_ms < due && !skip_passed {
            return Ok(Vec::new());
        }
        let played = self.advance(config)?;
        // A step that was overdue by less than an interval keeps the rhythm of the schedule. A longer
        // gap restarts it from now, so the next step is not due straight away.
        let overdue_by = now_ms.saturating_sub(due);
        self.next_match_at_ms = Some(if overdue_by < MATCH_INTERVAL_MS {
            due + MATCH_INTERVAL_MS
        } else {
            now_ms + MATCH_INTERVAL_MS
        });
        Ok(played)
    }

    /// Records when a pause begins and, once it ends, moves the next step back by its length, so
    /// a substitution does not use up the time the sim spent waiting.
    ///
    /// @param now_ms - The current time.
    fn sync_pause(&mut self, now_ms: u64) {
        match (self.sim_paused(), self.paused_at_ms) {
            (true, None) => self.paused_at_ms = Some(now_ms),
            (false, Some(paused_at)) => {
                self.paused_at_ms = None;
                if let Some(next) = self.next_match_at_ms.as_mut() {
                    *next += now_ms.saturating_sub(paused_at);
                }
            }
            _ => {}
        }
    }

    /// Plays the next step of the season: the next league match, every remaining league match when
    /// the skip vote has passed, or the next playoff match. Refused while a substitution is open.
    ///
    /// @param config - The ball model parameters.
    /// @returns The matches played in this step.
    /// @throws Returns a {@link LobbyError} if the sim is paused, the season is not running, or a match cannot be played.
    pub fn advance(&mut self, config: &ModifierConfig) -> Result<Vec<MatchOutcome>, LobbyError> {
        if self.sim_paused() {
            return Err(LobbyError::SimPaused);
        }
        match self.phase {
            Phase::League if self.skip_passed() => {
                self.skipped_after.get_or_insert(self.league.len() as u32);
                self.play_rest_of_league(config)
            }
            Phase::League => self
                .play_next_league_match(config)
                .map(|played| vec![played]),
            Phase::Playoffs => self.play_playoff_match(config),
            phase => Err(LobbyError::WrongPhase { phase }),
        }
    }

    /// Plays every league match that is left, which ends the league.
    ///
    /// @param config - The ball model parameters.
    /// @returns The matches played, in play order.
    /// @throws Returns a {@link LobbyError} if a match cannot be played.
    fn play_rest_of_league(
        &mut self,
        config: &ModifierConfig,
    ) -> Result<Vec<MatchOutcome>, LobbyError> {
        let mut played = Vec::new();
        while self.phase == Phase::League {
            played.push(self.play_next_league_match(config)?);
        }
        Ok(played)
    }

    /// Plays the next league match in the schedule. The last one builds the playoff bracket and
    /// holds the lobby on the league-ended screen until the admin starts the playoffs.
    ///
    /// @param config - The ball model parameters.
    /// @returns The match played.
    /// @throws Returns a {@link LobbyError} if a side or the bracket cannot be built.
    fn play_next_league_match(
        &mut self,
        config: &ModifierConfig,
    ) -> Result<MatchOutcome, LobbyError> {
        if self.league.is_empty() {
            self.default_missing_xis();
        }
        let sides = self.sides()?;
        let fixture = self
            .schedule
            .get(self.league.len())
            .cloned()
            .ok_or(LobbyError::WrongPhase { phase: self.phase })?;
        let home = find_side(&sides, &fixture.home_franchise_id)?;
        let away = find_side(&sides, &fixture.away_franchise_id)?;
        let match_id = format!(
            "r{:02}-{}-{}",
            fixture.round, fixture.home_franchise_id, fixture.away_franchise_id
        );
        let outcome = crate::match_simulator::simulate_match(
            &self.id,
            &match_id,
            fixture.round,
            home,
            away,
            crate::match_simulator::MatchKind::League,
            config,
        );
        self.league.push(outcome.clone());

        if self.league.len() == self.schedule.len() {
            let table = self.table();
            self.bracket = Some(PlayoffBracket::new(&table).map_err(LobbyError::Playoff)?);
            self.phase = Phase::LeagueEnded;
        }
        Ok(outcome)
    }

    /// Plays the next playoff match.
    ///
    /// @param config - The ball model parameters.
    /// @returns The single match played.
    /// @throws Returns a {@link LobbyError} if the bracket refuses the match.
    fn play_playoff_match(
        &mut self,
        config: &ModifierConfig,
    ) -> Result<Vec<MatchOutcome>, LobbyError> {
        let sides = self.sides()?;
        let bracket = self
            .bracket
            .as_mut()
            .ok_or(LobbyError::WrongPhase { phase: self.phase })?;
        let outcome = bracket
            .play_next(&self.id, &sides, config)
            .map_err(LobbyError::Playoff)?
            .clone();
        if bracket.next_round().is_none() {
            self.phase = Phase::Complete;
        }
        Ok(vec![outcome])
    }

    /// Gives every owner who saved no XI the strongest legal XI from their squad, so it locks with
    /// the rest when round one is played (`docs/game-design.md` section 4). The best batter is
    /// captain and the next is vice-captain, since the design sets no default. A squad with no
    /// legal XI keeps none, and {@link Self::sides} then blocks the round.
    fn default_missing_xis(&mut self) {
        for entry in self
            .squads
            .iter_mut()
            .filter(|entry| entry.starting_xi.is_none())
        {
            let Some(ids) = strongest_legal_xi(&entry.players) else {
                continue;
            };
            entry.starting_xi = Some(StartingXi {
                captain_id: ids[0].clone(),
                vice_captain_id: ids[1].clone(),
                player_ids: ids,
                impact_player_id: None,
            });
        }
    }

    /// Builds the sides for simulation now, from the squads and their chosen XIs.
    ///
    /// @returns One side per franchise, in batting order.
    /// @throws Returns {@link LobbyError::XiMissing} if any squad has no XI.
    fn sides(&self) -> Result<Vec<Side>, LobbyError> {
        self.sides_at(self.matches_played())
    }

    /// Builds the sides as they stood after `matches_played` matches. A substitution made later
    /// is undone, so a replay of an earlier match uses the XI it was played with.
    ///
    /// @param matches_played - How many matches had been played, league then playoffs.
    /// @returns One side per franchise, in batting order.
    /// @throws Returns {@link LobbyError::XiMissing} if any squad has no XI.
    fn sides_at(&self, matches_played: u32) -> Result<Vec<Side>, LobbyError> {
        let missing: Vec<String> = self
            .squads
            .iter()
            .filter(|entry| entry.starting_xi.is_none())
            .map(|entry| entry.franchise_id.clone())
            .collect();
        if !missing.is_empty() {
            return Err(LobbyError::XiMissing(missing));
        }
        Ok(self
            .squads
            .iter()
            .map(|entry| {
                let xi = starting_xi_at(entry, &self.substitutions, matches_played)
                    .map(|xi| xi.player_ids)
                    .unwrap_or_default();
                Side {
                    franchise_id: entry.franchise_id.clone(),
                    xi: xi
                        .iter()
                        .filter_map(|id| {
                            entry
                                .players
                                .iter()
                                .find(|player| &player.id == id)
                                .cloned()
                        })
                        .collect(),
                }
            })
            .collect())
    }

    /// Replays every played playoff match from its seed, with the XI it was played with, and
    /// lists its key moments (ADR 0007). The outcomes are the stored ones, so a replay can be
    /// checked against the bracket.
    ///
    /// @param config - The ball model parameters the bracket was played with.
    /// @returns One replay per played playoff match, in bracket order.
    /// @throws Returns a {@link LobbyError} if a side cannot be found for a played match.
    pub fn playoff_replays(&self, config: &ModifierConfig) -> Result<Vec<MatchReplay>, LobbyError> {
        let Some(bracket) = &self.bracket else {
            return Ok(Vec::new());
        };
        let league_len = self.league.len() as u32;
        bracket
            .matches()
            .iter()
            .enumerate()
            .map(|(index, outcome)| {
                // The bracket's match `index` was played after the league and `index` playoff
                // matches, so the XI is the one at that point.
                let sides = self.sides_at(league_len + index as u32)?;
                let home = find_side(&sides, &outcome.home_id)?;
                let away = find_side(&sides, &outcome.away_id)?;
                Ok(replay_match(
                    &self.id,
                    &outcome.id,
                    outcome.round,
                    home,
                    away,
                    MatchKind::Playoff,
                    config,
                ))
            })
            .collect()
    }

    /// Passes for every connected-away owner who has to act on the open lot, until none is left.
    ///
    /// A pass can close the lot and open the next one. That next lot is handled in the same
    /// way, so a lobby where every owner is disconnected moves through the pool.
    ///
    /// @param at_ms - The time of the passes.
    /// @returns The lots closed by these passes.
    /// @throws Returns a {@link LobbyError} if the auction refuses a pass.
    fn settle_disconnected(&mut self, at_ms: u64) -> Result<Vec<LotOutcome>, LobbyError> {
        let mut closed = Vec::new();
        while let Some(guest_id) = self.next_disconnected_pass() {
            let auction = self
                .auction
                .as_mut()
                .ok_or(LobbyError::WrongPhase { phase: self.phase })?;
            if let Some(outcome) = auction
                .pass_lot(&guest_id, at_ms)
                .map_err(LobbyError::Auction)?
            {
                closed.push(outcome);
            }
        }
        Ok(closed)
    }

    /// The first connected-away owner who still has to act on the open lot.
    ///
    /// @returns The owner's guest ID, or `None` if no auto-pass is due.
    fn next_disconnected_pass(&self) -> Option<String> {
        let auction = self.auction.as_ref()?;
        let lot = auction.current_lot()?;
        auction
            .owners()
            .iter()
            .find(|owner| {
                owner.can_bid()
                    && !self.connected.contains(&owner.guest_id)
                    && !lot.passed.iter().any(|id| id == &owner.guest_id)
                    && lot
                        .leader
                        .as_ref()
                        .is_none_or(|bid| bid.guest_id != owner.guest_id)
            })
            .map(|owner| owner.guest_id.clone())
    }

    /// Ends the auction once no lot is left. Builds every squad, then builds the league schedule
    /// and waits for the admin to open XI selection. Owners who are still active keep their squads. Every other
    /// franchise is a system squad, filled from the unsold pool and the released players.
    ///
    /// @returns `Ok(())` once the squads are built, or immediately if the auction is still running.
    /// @throws Returns a {@link LobbyError} if a system squad cannot be filled or the schedule is invalid.
    fn finish_auction_if_complete(&mut self) -> Result<(), LobbyError> {
        let Some(auction) = self.auction.as_ref() else {
            return Ok(());
        };
        if self.phase != Phase::Auction || !auction.is_complete() || !self.squads.is_empty() {
            return Ok(());
        }

        let mut pool: Vec<Player> = auction.unsold().to_vec();
        pool.extend(auction.released().iter().cloned());

        let mut squads = Vec::with_capacity(self.franchise_ids.len());
        for franchise_id in self.franchise_ids.clone() {
            let owner = auction.owners().iter().find(|owner| {
                owner.franchise_id == franchise_id && owner.status == SeatStatus::Active
            });
            match owner {
                Some(owner) if owner.squad.len() == SQUAD_SIZE => squads.push(SquadEntry {
                    franchise_id,
                    owner_guest_id: Some(owner.guest_id.clone()),
                    players: owner.squad.clone(),
                    starting_xi: None,
                    substitution_used: false,
                    xi_locked: false,
                }),
                _ => {
                    let players = fill_system_squad(&franchise_id, &mut pool)
                        .map_err(LobbyError::SystemSquad)?;
                    let starting_xi = strongest_legal_xi(&players).map(|ids| StartingXi {
                        captain_id: ids[0].clone(),
                        vice_captain_id: ids[1].clone(),
                        player_ids: ids,
                        impact_player_id: None,
                    });
                    squads.push(SquadEntry {
                        franchise_id,
                        owner_guest_id: None,
                        players,
                        starting_xi,
                        substitution_used: false,
                        xi_locked: true,
                    });
                }
            }
        }
        self.squads = squads;
        self.schedule = lobby_schedule(&self.template, &self.id).map_err(LobbyError::Schedule)?;
        // The lobby waits for the admin to open XI selection. With no owners, nobody can lock.
        let has_owners = self
            .squads
            .iter()
            .any(|entry| entry.owner_guest_id.is_some());
        if has_owners {
            self.phase = Phase::AuctionEnded;
        } else {
            self.phase = Phase::League;
        }
        Ok(())
    }

    /// When XI selection ends.
    ///
    /// @returns The deadline in milliseconds, or `None` before the auction has ended.
    pub fn xi_deadline_ms(&self) -> Option<u64> {
        self.xi_deadline_ms
    }

    /// The guest who can move the lobby to its next phase: the first to join.
    ///
    /// @returns The admin's guest ID, or `None` in a lobby with no guests.
    pub fn admin_guest_id(&self) -> Option<&str> {
        self.members.first().map(|member| member.guest_id.as_str())
    }

    /// Moves the lobby past a waiting screen. After the auction it opens XI selection and starts
    /// its clock. After XI selection it starts the season. After the league it starts the playoffs.
    /// Only the admin can do any of them.
    ///
    /// @param guest_id - The guest asking.
    /// @param at_ms - The current time, which starts the XI selection clock.
    /// @returns `Ok(())` when the lobby has moved on.
    /// @throws Returns {@link LobbyError::NotAdmin} for anyone but the admin, or {@link LobbyError::WrongPhase} when no waiting screen is showing.
    pub fn proceed(&mut self, guest_id: &str, at_ms: u64) -> Result<(), LobbyError> {
        if self.admin_guest_id() != Some(guest_id) {
            return Err(LobbyError::NotAdmin(guest_id.to_string()));
        }
        match self.phase {
            Phase::AuctionEnded => {
                self.phase = Phase::XiSelection;
                self.xi_deadline_ms = Some(at_ms + XI_SELECTION_MS);
                Ok(())
            }
            Phase::XisLocked => {
                self.phase = Phase::League;
                Ok(())
            }
            Phase::LeagueEnded => {
                self.phase = Phase::Playoffs;
                // The first playoff match waits one interval after the admin starts them.
                self.next_match_at_ms = None;
                Ok(())
            }
            phase => Err(LobbyError::WrongPhase { phase }),
        }
    }

    /// The owners who have locked their XI, in squad order.
    ///
    /// @returns Their guest IDs.
    pub fn xi_locked_guests(&self) -> Vec<String> {
        self.squads
            .iter()
            .filter(|entry| entry.xi_locked)
            .filter_map(|entry| entry.owner_guest_id.clone())
            .collect()
    }

    /// Ends XI selection once every owner has locked, or the deadline has passed. At the deadline
    /// the game fills each XI that is not locked with a legal XI chosen at random, seeded by the
    /// lobby and the owner, and locks it.
    ///
    /// @param now_ms - The current time.
    fn settle_xi_selection(&mut self, now_ms: u64) {
        if self.phase != Phase::XiSelection {
            return;
        }
        let late = self
            .xi_deadline_ms
            .is_some_and(|deadline| now_ms >= deadline);
        let everyone_locked = self
            .squads
            .iter()
            .filter(|entry| entry.owner_guest_id.is_some())
            .all(|entry| entry.xi_locked);
        if !late && !everyone_locked {
            return;
        }
        let lobby_id = self.id.clone();
        for entry in self.squads.iter_mut().filter(|entry| !entry.xi_locked) {
            let owner = entry.owner_guest_id.clone().unwrap_or_default();
            let seed = seed_from(&["xi-fill", &lobby_id, &owner]);
            if let Some(ids) = random_legal_xi(&entry.players, &mut GameRng::from_seed(seed)) {
                entry.starting_xi = Some(StartingXi {
                    captain_id: ids[0].clone(),
                    vice_captain_id: ids[1].clone(),
                    player_ids: ids,
                    impact_player_id: None,
                });
            }
            entry.xi_locked = true;
        }
        self.phase = Phase::XisLocked;
    }

    /// Checks the lobby is in the expected phase.
    ///
    /// @param expected - The phase the action needs.
    /// @returns `Ok(())` when the phase matches.
    /// @throws Returns {@link LobbyError::WrongPhase} otherwise.
    fn require_phase(&self, expected: Phase) -> Result<(), LobbyError> {
        if self.phase == expected {
            Ok(())
        } else {
            Err(LobbyError::WrongPhase { phase: self.phase })
        }
    }

    /// Checks the squads exist and the league has not started, which is when XIs can change.
    ///
    /// @returns `Ok(())` when XIs can be set.
    /// @throws Returns {@link LobbyError::XiLocked} once the first league match is played, or {@link LobbyError::WrongPhase} before the auction ends.
    fn require_squads_phase(&self) -> Result<(), LobbyError> {
        if !self.league.is_empty() {
            return Err(LobbyError::XiLocked);
        }
        if !matches!(
            self.phase,
            Phase::XiSelection | Phase::XisLocked | Phase::League
        ) {
            return Err(LobbyError::WrongPhase { phase: self.phase });
        }
        Ok(())
    }

    /// Finds the squad entry an owner holds.
    ///
    /// @param guest_id - The owner.
    /// @returns The owner's squad entry, mutably.
    /// @throws Returns {@link LobbyError::NotAnOwner} if the guest holds no squad.
    fn owner_entry_mut(&mut self, guest_id: &str) -> Result<&mut SquadEntry, LobbyError> {
        self.squads
            .iter_mut()
            .find(|entry| entry.owner_guest_id.as_deref() == Some(guest_id))
            .ok_or_else(|| LobbyError::NotAnOwner(guest_id.to_string()))
    }

    /// The running auction.
    ///
    /// @returns The auction, which must be in the auction phase.
    /// @throws Returns {@link LobbyError::WrongPhase} if the auction is not running.
    fn running_auction(&mut self) -> Result<&mut Auction, LobbyError> {
        let phase = self.phase;
        match self.auction.as_mut() {
            Some(auction) if phase == Phase::Auction => Ok(auction),
            _ => Err(LobbyError::WrongPhase { phase }),
        }
    }
}

/// Finds a side by franchise ID.
///
/// @param sides - The sides to search.
/// @param franchise_id - The franchise.
/// @returns The side, or {@link LobbyError::UnknownFranchise} if it is missing.
fn find_side<'a>(sides: &'a [Side], franchise_id: &str) -> Result<&'a Side, LobbyError> {
    sides
        .iter()
        .find(|side| side.franchise_id == franchise_id)
        .ok_or_else(|| LobbyError::UnknownFranchise(franchise_id.to_string()))
}

/// The XI a franchise had after `matches_played` matches: its current XI with every later
/// substitution of its owner undone, newest first. A system squad has no owner and never changes.
///
/// @param entry - The squad.
/// @param substitutions - Every substitution made, in order.
/// @param matches_played - The point to rebuild the XI at.
/// @returns The XI at that point, or `None` if no XI has been saved yet.
fn starting_xi_at(
    entry: &SquadEntry,
    substitutions: &[SubstitutionRecord],
    matches_played: u32,
) -> Option<StartingXi> {
    let mut xi = entry.starting_xi.clone()?;
    let Some(owner) = entry.owner_guest_id.as_deref() else {
        return Some(xi);
    };
    let later = substitutions
        .iter()
        .rev()
        .filter(|record| record.guest_id == owner && record.matches_played > matches_played);
    for record in later {
        if let Some(slot) = xi.player_ids.iter_mut().find(|id| **id == record.in_id) {
            *slot = record.out_id.clone();
        }
    }
    Some(xi)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::{Franchise, Role};
    use crate::seed_data::{parse_franchises, parse_players, parse_schedule};

    const PLAYERS: &str = include_str!("../../../../data/seeds/players.v1.json");
    const FRANCHISES: &str = include_str!("../../../../data/seeds/franchises.v1.json");
    const SCHEDULE: &str = include_str!("../../../../data/seeds/ipl-schedule.v1.json");

    fn seed() -> (Vec<String>, Vec<Player>, Vec<Fixture>) {
        let franchises: Vec<Franchise> = parse_franchises(FRANCHISES)
            .expect("franchises parse")
            .franchises;
        let players = parse_players(PLAYERS).expect("players parse").players;
        let template = parse_schedule(SCHEDULE).expect("schedule parses").league;
        (
            franchises
                .into_iter()
                .map(|franchise| franchise.id)
                .collect(),
            players,
            template,
        )
    }

    fn new_lobby(franchise_ids: Vec<String>, template: Vec<Fixture>) -> Lobby {
        Lobby::new("LOBBY1", "Test", "1.1.0", franchise_ids, template)
    }

    /// Joins a guest and claims a franchise for them.
    fn seat(lobby: &mut Lobby, guest: &str, franchise: &str) {
        lobby.join(guest, guest).expect("join");
        lobby.claim_franchise(guest, franchise).expect("claim");
    }

    /// Runs the auction to the end. Each lot is bid on, at base price, by the next of `bidders`
    /// who can still afford and need players, then the clock is advanced past the deadline. An
    /// empty list leaves every lot alone.
    /// Has the admin open XI selection, if the lobby is waiting to. Other phases are left alone.
    fn open_xi_selection(lobby: &mut Lobby) {
        if let Some(admin) = lobby.admin_guest_id().map(str::to_string) {
            let _ = lobby.proceed(&admin, 0);
        }
    }

    fn run_auction(lobby: &mut Lobby, bidders: &[&str]) {
        let mut now = 0u64;
        let mut turn = 0usize;
        for _ in 0..1_000 {
            if lobby.phase() != Phase::Auction || lobby.auction().is_some_and(Auction::is_complete)
            {
                break;
            }
            let base = lobby
                .auction()
                .and_then(Auction::current_lot)
                .map(|lot| lot.player.base_price);
            if let Some(base) = base {
                let eligible: Vec<&str> = bidders
                    .iter()
                    .copied()
                    .filter(|guest| {
                        lobby
                            .auction()
                            .and_then(|auction| {
                                auction
                                    .owners()
                                    .iter()
                                    .find(|owner| owner.guest_id == *guest)
                            })
                            .is_some_and(|owner| owner.can_bid())
                    })
                    .collect();
                if !eligible.is_empty() {
                    let guest = eligible[turn % eligible.len()];
                    turn += 1;
                    let _ = lobby.place_bid(guest, base, now);
                }
            }
            now += 5_000;
            lobby.tick(now).expect("auction is running");
        }
        assert!(
            lobby.auction().is_some_and(Auction::is_complete),
            "auction should finish"
        );
    }

    #[test]
    fn a_guest_joins_then_claims_a_franchise_that_is_then_taken_for_others() {
        let (ids, _, template) = seed();
        let mut lobby = new_lobby(ids, template);
        assert_eq!(
            lobby.claim_franchise("guest-a", "csk"),
            Err(LobbyError::NotAMember("guest-a".to_string()))
        );
        lobby.join("guest-a", "Asha").expect("join");
        lobby.join("guest-b", "Ben").expect("join");
        lobby.claim_franchise("guest-a", "csk").expect("claim");
        assert_eq!(
            lobby.claim_franchise("guest-b", "csk"),
            Err(LobbyError::FranchiseTaken("csk".to_string()))
        );
        assert_eq!(
            lobby.claim_franchise("guest-a", "nope"),
            Err(LobbyError::UnknownFranchise("nope".to_string()))
        );
    }

    #[test]
    fn claiming_again_replaces_a_claim_and_repeating_it_is_a_no_op() {
        let (ids, _, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby
            .claim_franchise("guest-a", "csk")
            .expect("same franchise is a no-op");
        lobby
            .claim_franchise("guest-a", "mi")
            .expect("switching to a free franchise");
        assert_eq!(lobby.claims().len(), 1);
        assert_eq!(lobby.claims()[0].franchise_id, "mi");
    }

    #[test]
    fn the_lobby_holds_ten_guests_and_joining_again_is_a_no_op() {
        let (ids, _, template) = seed();
        let mut lobby = new_lobby(ids, template);
        for index in 0..MAX_OWNERS {
            lobby.join(&format!("guest-{index}"), "x").expect("join");
        }
        lobby
            .join("guest-0", "again")
            .expect("rejoining is a no-op");
        assert_eq!(lobby.join("late", "x"), Err(LobbyError::LobbyFull));
    }

    #[test]
    fn the_auction_needs_at_least_one_guest_and_every_guest_needs_a_franchise() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids.clone(), template.clone());
        assert_eq!(
            lobby.start_auction(players.clone(), 0),
            Err(LobbyError::NoOwners)
        );

        lobby.join("guest-a", "a").expect("join");
        assert_eq!(
            lobby.start_auction(players, 0),
            Err(LobbyError::UnclaimedOwners(vec!["guest-a".to_string()]))
        );
    }

    #[test]
    fn with_no_owner_bidding_every_franchise_gets_a_system_squad_and_the_league_starts() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &[]);
        open_xi_selection(&mut lobby);

        assert_eq!(lobby.squads().len(), 10);
        assert!(
            lobby
                .squads()
                .iter()
                .all(|entry| entry.owner_guest_id.is_none() || entry.franchise_id == "csk")
        );
        assert!(
            lobby
                .squads()
                .iter()
                .all(|entry| entry.players.len() == SQUAD_SIZE)
        );
        assert!(
            lobby
                .squads()
                .iter()
                .all(|entry| entry.starting_xi.is_some())
        );
        assert_eq!(lobby.phase(), Phase::League);
        assert_eq!(lobby.schedule().len(), 70);
        assert_eq!(lobby.round(), 0);

        let mut all_ids: Vec<&str> = lobby
            .squads()
            .iter()
            .flat_map(|entry| entry.players.iter().map(|p| p.id.as_str()))
            .collect();
        all_ids.sort_unstable();
        let before = all_ids.len();
        all_ids.dedup();
        assert_eq!(all_ids.len(), before, "no player is in two squads");
    }

    #[test]
    fn an_owner_who_buys_fifteen_keeps_the_squad_and_sets_an_xi() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);
        open_xi_selection(&mut lobby);

        let owned = lobby
            .squads()
            .iter()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .expect("owner keeps a squad");
        assert_eq!(owned.franchise_id, "csk");
        assert_eq!(owned.players.len(), SQUAD_SIZE);

        let legal = strongest_legal_xi(&owned.players).expect("the bought squad has a legal XI");
        let captain = legal[0].clone();
        let vice = legal[1].clone();
        lobby
            .set_starting_xi("guest-a", legal, &captain, &vice, None)
            .expect("the legal XI is accepted");
    }

    #[test]
    fn an_illegal_xi_is_refused() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);
        open_xi_selection(&mut lobby);
        let result = lobby.set_starting_xi("guest-a", vec!["x".to_string()], "x", "x", None);
        assert!(matches!(
            result,
            Err(LobbyError::InvalidXi(SquadError::WrongXiSize { found: 1 }))
        ));
    }

    #[test]
    fn the_league_and_playoffs_play_to_a_champion() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &[]);
        open_xi_selection(&mut lobby);

        let config = ModifierConfig::default();
        for round in 1..=LEAGUE_ROUNDS {
            for _ in 0..5 {
                assert_eq!(lobby.advance(&config).expect("match plays").len(), 1);
            }
            assert_eq!(lobby.round(), round);
        }
        assert_eq!(lobby.league().len(), 70);
        assert_eq!(lobby.phase(), Phase::LeagueEnded);
        assert_eq!(lobby.round(), 14);
        assert!(
            matches!(lobby.advance(&config), Err(LobbyError::WrongPhase { .. })),
            "no playoff match is played until the admin starts the playoffs"
        );
        lobby
            .proceed("guest-a", 0)
            .expect("the admin starts the playoffs");
        assert_eq!(lobby.phase(), Phase::Playoffs);

        for _ in 0..4 {
            lobby.advance(&config).expect("playoff match plays");
        }
        assert_eq!(lobby.phase(), Phase::Complete);
        assert_eq!(lobby.round(), FINAL_ROUND);
        let champion = lobby.champion().expect("champion crowned").to_string();
        assert!(
            lobby
                .table()
                .iter()
                .take(4)
                .any(|record| record.franchise_id == champion)
        );
        assert_eq!(lobby.played_matches().len(), 74);
    }

    #[test]
    fn the_auction_ends_in_xi_selection_and_the_season_waits_for_every_owner() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        seat(&mut lobby, "guest-b", "mi");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);

        assert_eq!(lobby.phase(), Phase::AuctionEnded);
        assert!(lobby.xi_deadline_ms().is_none());
        assert!(matches!(
            lobby.proceed("guest-b", 5_000),
            Err(LobbyError::NotAdmin(_))
        ));
        assert_eq!(lobby.phase(), Phase::AuctionEnded);
        lobby.proceed("guest-a", 5_000).expect("the admin proceeds");
        assert_eq!(lobby.phase(), Phase::XiSelection);
        assert_eq!(lobby.xi_deadline_ms(), Some(5_000 + XI_SELECTION_MS));
        assert!(lobby.xi_locked_guests().is_empty());
        lobby
            .advance_clock(60_000, &ModifierConfig::default())
            .expect("a clock read before the deadline");
        assert_eq!(lobby.phase(), Phase::XiSelection);
        assert_eq!(lobby.matches_played(), 0);
    }

    #[test]
    fn the_last_owner_to_lock_ends_xi_selection_and_the_admin_starts_the_league() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);
        open_xi_selection(&mut lobby);
        let squad = lobby
            .squads()
            .iter()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .expect("owner keeps a squad")
            .players
            .clone();
        let legal = strongest_legal_xi(&squad).expect("a legal XI");
        let bench = squad
            .iter()
            .find(|player| !legal.contains(&player.id))
            .expect("a bench player")
            .id
            .clone();

        lobby
            .set_starting_xi("guest-a", legal.clone(), &legal[0], &legal[1], Some(&bench))
            .expect("locks");

        assert_eq!(lobby.phase(), Phase::XisLocked);
        assert_eq!(lobby.xi_locked_guests(), vec!["guest-a".to_string()]);
        assert!(matches!(
            lobby.set_starting_xi("guest-a", legal.clone(), &legal[0], &legal[1], None),
            Err(LobbyError::XiLocked)
        ));
        lobby
            .proceed("guest-a", 9)
            .expect("the admin starts the season");
        assert_eq!(lobby.phase(), Phase::League);
        assert!(matches!(
            lobby.proceed("guest-a", 10),
            Err(LobbyError::WrongPhase { .. })
        ));
        let stored = lobby
            .squads()
            .iter()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .and_then(|entry| entry.starting_xi.clone())
            .expect("stored");
        assert_eq!(stored.impact_player_id, Some(bench));
    }

    #[test]
    fn an_owner_who_did_not_lock_gets_a_legal_xi_at_the_deadline() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        seat(&mut lobby, "guest-b", "mi");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a", "guest-b"]);
        open_xi_selection(&mut lobby);
        let deadline = lobby.xi_deadline_ms().expect("a deadline");

        lobby
            .advance_clock(deadline - 1, &ModifierConfig::default())
            .expect("early read");
        assert_eq!(lobby.phase(), Phase::XiSelection);
        lobby
            .advance_clock(deadline, &ModifierConfig::default())
            .expect("deadline read");

        assert_eq!(lobby.phase(), Phase::XisLocked);
        assert_eq!(lobby.xi_locked_guests().len(), 2);
        for entry in lobby.squads().iter().filter(|e| e.owner_guest_id.is_some()) {
            let xi = entry.starting_xi.as_ref().expect("an XI was filled");
            validate_starting_xi(
                &entry.players,
                &xi.player_ids,
                &xi.captain_id,
                &xi.vice_captain_id,
            )
            .expect("the filled XI is legal");
        }
    }

    #[test]
    fn a_locked_xi_cannot_be_locked_again_during_xi_selection() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        seat(&mut lobby, "guest-b", "mi");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a", "guest-b"]);
        open_xi_selection(&mut lobby);
        let squad = lobby
            .squads()
            .iter()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .expect("owner keeps a squad")
            .players
            .clone();
        let legal = strongest_legal_xi(&squad).expect("a legal XI");
        lobby
            .set_starting_xi("guest-a", legal.clone(), &legal[0], &legal[1], None)
            .expect("locks");

        assert_eq!(lobby.phase(), Phase::XiSelection);
        assert!(matches!(
            lobby.set_starting_xi("guest-a", legal.clone(), &legal[0], &legal[1], None),
            Err(LobbyError::XiLocked)
        ));
    }

    #[test]
    fn a_round_is_blocked_while_an_owner_has_no_legal_xi() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);
        open_xi_selection(&mut lobby);
        let owned = lobby
            .squads
            .iter_mut()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .expect("owner keeps a squad");
        owned
            .players
            .retain(|player| player.role != Role::WicketKeeper);
        lobby.settle_xi_selection(u64::MAX);
        open_xi_selection(&mut lobby);

        assert!(matches!(
            lobby.advance(&ModifierConfig::default()),
            Err(LobbyError::XiMissing(missing)) if missing == vec!["csk".to_string()]
        ));
    }

    #[test]
    fn a_disconnected_owner_is_passed_on_each_lot() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        seat(&mut lobby, "guest-b", "mi");
        lobby.set_connected("guest-b", false).expect("disconnect");
        lobby.start_auction(players, 0).expect("auction starts");

        // guest-b is passed on the first lot, so guest-a's bid is the only one left to resolve.
        let lot = lobby
            .auction()
            .and_then(Auction::current_lot)
            .expect("a lot is open")
            .clone();
        lobby
            .place_bid("guest-a", lot.player.base_price, 0)
            .expect("bid accepted");
        assert_eq!(lobby.phase(), Phase::Auction);
        let closed = lobby.tick(5_000).expect("tick works");
        assert!(
            matches!(closed.first(), Some(LotOutcome::Sold { guest_id, .. }) if guest_id == "guest-a")
        );
    }

    #[test]
    fn a_reconnected_owner_bids_again_on_the_next_lot() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        seat(&mut lobby, "guest-b", "mi");
        lobby.set_connected("guest-b", false).expect("disconnect");
        lobby.start_auction(players, 0).expect("auction starts");
        lobby.set_connected("guest-b", true).expect("reconnect");

        let lot = lobby
            .auction()
            .and_then(Auction::current_lot)
            .expect("a lot is open")
            .clone();
        lobby
            .place_bid("guest-a", lot.player.base_price, 0)
            .expect("bid accepted");
        // guest-b was passed on the first lot, so they bid on the next one.
        lobby.tick(5_000).expect("tick works");
        let next = lobby
            .auction()
            .and_then(Auction::current_lot)
            .expect("next lot open")
            .clone();
        assert_eq!(
            lobby.place_bid("guest-b", next.player.base_price, 5_000),
            Ok(())
        );
    }

    #[test]
    fn the_free_substitution_waits_for_the_first_match_and_is_used_once() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);
        open_xi_selection(&mut lobby);

        let squad = lobby
            .squads()
            .iter()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .expect("owner keeps a squad")
            .clone();
        let legal = strongest_legal_xi(&squad.players).expect("a legal XI");
        lobby
            .set_starting_xi("guest-a", legal.clone(), &legal[0], &legal[1], None)
            .expect("XI saved");
        open_xi_selection(&mut lobby);

        // Same role as the player leaving, so the XI stays legal after the swap. Leadership is
        // in the first two places, so the player leaving is taken from later in the order.
        let role_of = |id: &str| {
            squad
                .players
                .iter()
                .find(|player| player.id == id)
                .map(|player| player.role)
        };
        let (out, incoming) = legal
            .iter()
            .skip(2)
            .find_map(|out| {
                let role = role_of(out)?;
                squad
                    .players
                    .iter()
                    .find(|player| player.role == role && !legal.contains(&player.id))
                    .map(|player| (out.clone(), player.id.clone()))
            })
            .expect("a bench player shares a role with someone in the XI");

        assert_eq!(
            lobby.begin_substitution("guest-a"),
            Err(LobbyError::Substitution(SubstitutionError::NotYetPlayed))
        );

        lobby
            .advance(&ModifierConfig::default())
            .expect("first match plays");
        assert_eq!(
            lobby.substitute("guest-a", &out, &incoming),
            Err(LobbyError::Substitution(SubstitutionError::NotInProgress)),
            "a swap needs the substitution opened first"
        );
        lobby
            .begin_substitution("guest-a")
            .expect("the substitution opens after the first match");
        assert_eq!(
            lobby.substitute("guest-a", &legal[0], &incoming),
            Err(LobbyError::Substitution(
                SubstitutionError::CaptainOrViceCaptain
            ))
        );
        lobby
            .substitute("guest-a", &out, &incoming)
            .expect("the free swap is made");
        assert_eq!(lobby.substitutions().len(), 1);
        assert_eq!(lobby.substitutions()[0].matches_played, 1);
        assert_eq!(
            lobby.begin_substitution("guest-a"),
            Err(LobbyError::Substitution(SubstitutionError::AlreadyUsed))
        );
    }

    /// Builds a lobby with `owners` owners who have each saved the strongest legal XI, and runs
    /// the first league match so substitutions are open.
    fn lobby_after_first_match(owners: &[(&str, &str)]) -> Lobby {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        for (guest, franchise) in owners {
            seat(&mut lobby, guest, franchise);
        }
        lobby.start_auction(players, 0).expect("auction starts");
        let guests: Vec<&str> = owners.iter().map(|(guest, _)| *guest).collect();
        run_auction(&mut lobby, &guests);
        open_xi_selection(&mut lobby);
        for (guest, _) in owners {
            let squad = lobby
                .squads()
                .iter()
                .find(|entry| entry.owner_guest_id.as_deref() == Some(*guest))
                .expect("owner keeps a squad")
                .clone();
            let legal = strongest_legal_xi(&squad.players).expect("a legal XI");
            lobby
                .set_starting_xi(guest, legal.clone(), &legal[0], &legal[1], None)
                .expect("XI saved");
        }
        let admin = lobby.admin_guest_id().expect("an admin").to_string();
        lobby
            .proceed(&admin, 0)
            .expect("the admin starts the season");
        lobby
            .advance(&ModifierConfig::default())
            .expect("first match plays");
        lobby
    }

    /// Finds a bench player who shares a role with a non-leader in the owner's XI, returning the
    /// XI player leaving and the bench player coming in.
    fn a_legal_swap(lobby: &Lobby, guest: &str) -> (String, String) {
        let entry = lobby
            .squads()
            .iter()
            .find(|entry| entry.owner_guest_id.as_deref() == Some(guest))
            .expect("owner has a squad");
        let xi = entry.starting_xi.as_ref().expect("XI saved");
        xi.player_ids
            .iter()
            .skip(2)
            .find_map(|out| {
                let role = entry.players.iter().find(|p| &p.id == out)?.role;
                entry
                    .players
                    .iter()
                    .find(|p| p.role == role && !xi.player_ids.contains(&p.id))
                    .map(|p| (out.clone(), p.id.clone()))
            })
            .expect("a bench player shares a role with someone in the XI")
    }

    #[test]
    fn a_playoff_replay_uses_the_xi_each_match_was_played_with() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk")]);
        let config = ModifierConfig::default();
        while lobby.phase() == Phase::League {
            lobby.advance(&config).expect("league match plays");
        }
        lobby.proceed("guest-a", 0).expect("the playoffs start");
        lobby.advance(&config).expect("qualifier 1 plays");

        // A swap made after qualifier 1 must not change qualifier 1 when it is replayed.
        let (out, incoming) = a_legal_swap(&lobby, "guest-a");
        lobby
            .begin_substitution("guest-a")
            .expect("the substitution opens in the playoffs");
        lobby
            .substitute("guest-a", &out, &incoming)
            .expect("the swap is made");
        lobby.advance(&config).expect("eliminator plays");

        let replays = lobby.playoff_replays(&config).expect("the playoffs replay");
        let stored = lobby.bracket().expect("the bracket exists").matches();
        assert_eq!(replays.len(), 2);
        for (replay, outcome) in replays.iter().zip(stored) {
            assert_eq!(&replay.outcome, outcome);
        }
    }

    #[test]
    fn an_open_substitution_pauses_the_sim_until_it_is_confirmed() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk"), ("guest-b", "mi")]);
        let config = ModifierConfig::default();
        let (out, incoming) = a_legal_swap(&lobby, "guest-a");

        lobby.begin_substitution("guest-a").expect("opens");
        assert!(lobby.sim_paused());
        assert_eq!(lobby.advance(&config), Err(LobbyError::SimPaused));

        lobby
            .begin_substitution("guest-b")
            .expect("a second owner queues");
        lobby
            .substitute("guest-a", &out, &incoming)
            .expect("confirmed");
        assert!(lobby.sim_paused(), "guest-b is still substituting");
        assert_eq!(lobby.advance(&config), Err(LobbyError::SimPaused));

        lobby.cancel_substitution("guest-b");
        assert!(!lobby.sim_paused());
        lobby.advance(&config).expect("the sim resumes");
    }

    #[test]
    fn cancelling_a_substitution_resumes_the_sim_without_using_it_up() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk")]);
        let config = ModifierConfig::default();
        let (out, incoming) = a_legal_swap(&lobby, "guest-a");

        lobby.begin_substitution("guest-a").expect("opens");
        lobby.cancel_substitution("guest-a");
        lobby.advance(&config).expect("the sim resumes");
        lobby
            .begin_substitution("guest-a")
            .expect("still available");
        lobby
            .substitute("guest-a", &out, &incoming)
            .expect("the swap is made");
    }

    #[test]
    fn a_disconnect_cancels_an_open_substitution_and_resumes_the_sim() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk"), ("guest-b", "mi")]);
        lobby.begin_substitution("guest-b").expect("opens");
        lobby.set_connected("guest-b", false).expect("disconnect");
        assert!(!lobby.sim_paused());
        lobby
            .advance(&ModifierConfig::default())
            .expect("the sim resumes");
    }

    #[test]
    fn the_skip_vote_needs_strictly_more_than_half_of_the_owners() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk"), ("guest-b", "mi")]);
        assert_eq!(lobby.skip_threshold(), 2);

        lobby.set_skip_vote("guest-a", true).expect("votes");
        assert!(
            !lobby.skip_passed(),
            "one of two is a tie, which is not a majority"
        );

        lobby.set_skip_vote("guest-b", true).expect("votes");
        assert!(lobby.skip_passed());
        lobby
            .advance(&ModifierConfig::default())
            .expect("the league is skipped");
        assert_eq!(lobby.skipped_after(), Some(1));
        assert_eq!(lobby.phase(), Phase::LeagueEnded);
        assert_eq!(lobby.league().len(), 70);
    }

    #[test]
    fn a_disconnected_owner_does_not_count_towards_the_skip_vote() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk"), ("guest-b", "mi")]);
        lobby.set_skip_vote("guest-a", true).expect("votes");
        lobby.set_skip_vote("guest-b", true).expect("votes");
        lobby.set_connected("guest-b", false).expect("disconnect");
        assert!(!lobby.skip_passed());
        assert_eq!(lobby.skip_voters(), vec!["guest-a".to_string()]);
    }

    #[test]
    fn league_matches_follow_the_schedule_one_at_a_time() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &[]);
        open_xi_selection(&mut lobby);

        let config = ModifierConfig::default();
        for fixture in lobby.schedule().to_vec() {
            let played = lobby.advance(&config).expect("match plays");
            assert_eq!(played[0].round, fixture.round);
            assert_eq!(played[0].home_id, fixture.home_franchise_id);
            assert_eq!(played[0].away_id, fixture.away_franchise_id);
        }
        assert_eq!(lobby.phase(), Phase::LeagueEnded);
    }

    /// A lobby with one owner in the league, before any match has been played.
    fn lobby_in_league() -> Lobby {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &[]);
        open_xi_selection(&mut lobby);
        lobby
    }

    #[test]
    fn the_first_season_step_waits_one_interval_and_then_one_step_is_due_each_interval() {
        let mut lobby = lobby_in_league();
        let config = ModifierConfig::default();

        assert!(
            lobby
                .advance_clock(1_000, &config)
                .expect("clock reads")
                .is_empty()
        );
        assert_eq!(lobby.next_match_at_ms(), Some(2_500));
        assert!(
            lobby
                .advance_clock(2_499, &config)
                .expect("clock reads")
                .is_empty()
        );
        assert_eq!(
            lobby
                .advance_clock(2_500, &config)
                .expect("first match plays")
                .len(),
            1
        );
        assert_eq!(lobby.next_match_at_ms(), Some(4_000));
        assert_eq!(lobby.matches_played(), 1);
    }

    #[test]
    fn a_read_long_after_a_step_is_due_plays_one_step_and_schedules_from_now() {
        let mut lobby = lobby_in_league();
        let config = ModifierConfig::default();
        lobby.advance_clock(0, &config).expect("clock starts");

        let played = lobby
            .advance_clock(10_000, &config)
            .expect("the overdue step plays");
        assert_eq!(played.len(), 1);
        assert_eq!(lobby.next_match_at_ms(), Some(11_500));
        assert!(
            lobby
                .advance_clock(10_100, &config)
                .expect("clock reads")
                .is_empty()
        );
        assert_eq!(lobby.matches_played(), 1);
    }

    #[test]
    fn a_read_shortly_after_a_step_is_due_keeps_the_schedule_rhythm() {
        let mut lobby = lobby_in_league();
        let config = ModifierConfig::default();
        lobby.advance_clock(0, &config).expect("clock starts");

        lobby.advance_clock(1_600, &config).expect("the step plays");
        assert_eq!(lobby.next_match_at_ms(), Some(3_000));
    }

    #[test]
    fn the_clock_stands_still_outside_the_season() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");

        assert!(
            lobby
                .advance_clock(60_000, &ModifierConfig::default())
                .expect("clock reads")
                .is_empty()
        );
        assert_eq!(lobby.next_match_at_ms(), None);
    }

    #[test]
    fn a_substitution_holds_the_clock_and_the_pause_does_not_use_up_the_next_step() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk"), ("guest-b", "mi")]);
        let config = ModifierConfig::default();
        lobby.advance_clock(0, &config).expect("clock starts");
        assert_eq!(lobby.next_match_at_ms(), Some(1_500));

        lobby.begin_substitution("guest-a").expect("opens");
        assert!(
            lobby
                .advance_clock(1_000, &config)
                .expect("paused")
                .is_empty()
        );
        assert!(
            lobby
                .advance_clock(9_000, &config)
                .expect("still paused")
                .is_empty()
        );
        assert_eq!(lobby.next_match_at_ms(), Some(1_500));

        lobby.cancel_substitution("guest-a");
        assert!(
            lobby
                .advance_clock(9_000, &config)
                .expect("resumed")
                .is_empty()
        );
        assert_eq!(lobby.next_match_at_ms(), Some(9_500));
        assert_eq!(lobby.matches_played(), 1);

        lobby
            .advance_clock(9_500, &config)
            .expect("the next step plays");
        assert_eq!(lobby.matches_played(), 2);
    }

    #[test]
    fn a_passed_skip_vote_is_played_at_once_without_waiting_for_the_clock() {
        let mut lobby = lobby_after_first_match(&[("guest-a", "csk")]);
        let config = ModifierConfig::default();
        lobby.advance_clock(0, &config).expect("clock starts");
        lobby.set_skip_vote("guest-a", true).expect("votes");

        lobby
            .advance_clock(1, &config)
            .expect("the rest of the league plays");
        assert_eq!(lobby.phase(), Phase::LeagueEnded);
        assert_eq!(lobby.skipped_after(), Some(1));
    }

    #[test]
    fn a_due_step_blocked_by_an_owner_without_a_legal_xi_stays_due_until_it_can_play() {
        let (ids, players, template) = seed();
        let mut lobby = new_lobby(ids, template);
        seat(&mut lobby, "guest-a", "csk");
        lobby.start_auction(players, 0).expect("auction starts");
        run_auction(&mut lobby, &["guest-a"]);
        open_xi_selection(&mut lobby);
        let owned = lobby
            .squads
            .iter_mut()
            .find(|entry| entry.owner_guest_id.as_deref() == Some("guest-a"))
            .expect("owner keeps a squad");
        owned
            .players
            .retain(|player| player.role != Role::WicketKeeper);
        lobby.settle_xi_selection(u64::MAX);
        open_xi_selection(&mut lobby);
        let config = ModifierConfig::default();
        lobby.advance_clock(0, &config).expect("clock starts");

        assert!(matches!(
            lobby.advance_clock(1_500, &config),
            Err(LobbyError::XiMissing(_))
        ));
        assert!(matches!(
            lobby.advance_clock(9_000, &config),
            Err(LobbyError::XiMissing(_))
        ));
        assert_eq!(lobby.matches_played(), 0);
    }
}
