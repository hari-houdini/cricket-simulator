//! Squad and starting XI rules (docs/game-design.md section 4).

use crate::models::{Category, Lakhs, Player, Role};

/// Players drafted by each owner (GLOSSARY.md, Squad).
pub const SQUAD_SIZE: usize = 15;
/// Players in the starting XI (GLOSSARY.md, Starting XI).
pub const XI_SIZE: usize = 11;
/// Each owner's purse at the start of the auction, ₹100cr in lakhs.
pub const PURSE_LAKHS: Lakhs = 10_000;
/// The fewest players of each role in the starting XI, in rule order. 9 of the 11 places are
/// reserved; the other 2 are flex slots for any role (docs/adr/0012-starting-xi-selection.md).
pub const XI_ROLE_MINIMUMS: [(Role, usize); 4] = [
    (Role::Batter, 3),
    (Role::WicketKeeper, 1),
    (Role::AllRounder, 2),
    (Role::Bowler, 3),
];
/// The most overseas players in the starting XI.
pub const XI_MAX_OVERSEAS: usize = 4;
/// The fewest uncapped Indian players in the starting XI.
pub const XI_MIN_UNCAPPED: usize = 2;

/// Why a squad or starting XI breaks a rule.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SquadError {
    /// The squad does not have exactly 15 distinct players.
    WrongSquadSize { found: usize },
    /// The same player appears twice.
    DuplicatePlayer(String),
    /// The squad costs more than the purse.
    OverPurse { spent: Lakhs },
    /// The starting XI does not have 11 players.
    WrongXiSize { found: usize },
    /// A starting XI player is not in the squad.
    NotInSquad(String),
    /// The starting XI has fewer players of a role than its minimum.
    RoleMinimum { role: Role, found: usize },
    /// The starting XI has more than 4 overseas players.
    TooManyOverseas { found: usize },
    /// The starting XI has fewer than 2 uncapped Indian players.
    TooFewUncapped { found: usize },
    /// The captain is not in the starting XI.
    CaptainNotInXi,
    /// The vice-captain is not in the starting XI.
    ViceCaptainNotInXi,
    /// The captain and vice-captain are the same player.
    SameCaptainAndViceCaptain,
}

/// Checks that a squad has 15 distinct players and fits within the purse.
///
/// @param players - The drafted players.
/// @returns `Ok(())` when the squad is legal.
/// @throws Returns a {@link SquadError} when the size, duplicates or spend break the rules.
pub fn validate_squad(players: &[Player]) -> Result<(), SquadError> {
    if players.len() != SQUAD_SIZE {
        return Err(SquadError::WrongSquadSize {
            found: players.len(),
        });
    }
    for (index, player) in players.iter().enumerate() {
        if players[..index]
            .iter()
            .any(|earlier| earlier.id == player.id)
        {
            return Err(SquadError::DuplicatePlayer(player.id.clone()));
        }
    }
    let spent = total_spent(players);
    if spent > PURSE_LAKHS {
        return Err(SquadError::OverPurse { spent });
    }
    Ok(())
}

/// Adds up the base-price cost of a set of players.
///
/// @param players - The players to total.
/// @returns The sum of their base prices in lakhs.
pub fn total_spent(players: &[Player]) -> Lakhs {
    players.iter().map(|player| player.base_price).sum()
}

/// Checks a starting XI against the rules in `docs/game-design.md` section 4.
///
/// @param squad - The owner's squad.
/// @param xi_ids - The 11 player IDs in the starting XI.
/// @param captain_id - The captain, who must be in the XI.
/// @param vice_captain_id - The vice-captain, who must be in the XI and differ from the captain.
/// @returns `Ok(())` when the XI is legal.
/// @throws Returns a {@link SquadError} for the first rule that fails.
pub fn validate_starting_xi(
    squad: &[Player],
    xi_ids: &[String],
    captain_id: &str,
    vice_captain_id: &str,
) -> Result<(), SquadError> {
    if xi_ids.len() != XI_SIZE {
        return Err(SquadError::WrongXiSize {
            found: xi_ids.len(),
        });
    }
    for (index, id) in xi_ids.iter().enumerate() {
        if xi_ids[..index].contains(id) {
            return Err(SquadError::DuplicatePlayer(id.clone()));
        }
    }
    for id in xi_ids {
        if !squad.iter().any(|player| &player.id == id) {
            return Err(SquadError::NotInSquad(id.clone()));
        }
    }
    if !xi_ids.iter().any(|id| id == captain_id) {
        return Err(SquadError::CaptainNotInXi);
    }
    if !xi_ids.iter().any(|id| id == vice_captain_id) {
        return Err(SquadError::ViceCaptainNotInXi);
    }
    if captain_id == vice_captain_id {
        return Err(SquadError::SameCaptainAndViceCaptain);
    }

    let xi: Vec<&Player> = squad
        .iter()
        .filter(|player| xi_ids.contains(&player.id))
        .collect();

    match xi_composition_error(&xi) {
        Some(error) => Err(error),
        None => Ok(()),
    }
}

/// Checks the composition rules of a full starting XI: role minimums, the overseas cap and the
/// uncapped Indian minimum, in that order. The size and captain checks are separate.
///
/// @param xi - The 11 players.
/// @returns The first rule broken, or `None` when the composition is legal.
pub fn xi_composition_error(xi: &[&Player]) -> Option<SquadError> {
    for (role, minimum) in XI_ROLE_MINIMUMS {
        let found = xi.iter().filter(|player| player.role == role).count();
        if found < minimum {
            return Some(SquadError::RoleMinimum { role, found });
        }
    }
    let overseas = xi.iter().filter(|player| player.overseas).count();
    if overseas > XI_MAX_OVERSEAS {
        return Some(SquadError::TooManyOverseas { found: overseas });
    }
    let uncapped = xi
        .iter()
        .filter(|player| !player.overseas && player.category == Category::Uncapped)
        .count();
    if uncapped < XI_MIN_UNCAPPED {
        return Some(SquadError::TooFewUncapped { found: uncapped });
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    fn player(id: &str, role: Role, base_price: Lakhs) -> Player {
        Player {
            id: id.to_string(),
            name: id.to_string(),
            franchise_id: None,
            role,
            category: Category::Capped,
            retired: false,
            overseas: false,
            batting: 50,
            bowling: 50,
            fielding: 50,
            base_price,
            trouble_rating: 0,
        }
    }

    /// 15 players: 1 keeper, 4 bowlers, 2 all-rounders, 8 batters.
    fn legal_squad() -> Vec<Player> {
        let mut players = vec![player("wk", Role::WicketKeeper, 100)];
        for index in 0..4 {
            players.push(player(&format!("bowler-{index}"), Role::Bowler, 100));
        }
        for index in 0..2 {
            players.push(player(&format!("ar-{index}"), Role::AllRounder, 100));
        }
        for index in 0..8 {
            players.push(player(&format!("bat-{index}"), Role::Batter, 100));
        }
        // bat-0 and bat-1 are the uncapped Indian players; bat-5 to bat-7 are overseas.
        for batter in players.iter_mut().filter(|p| p.id.starts_with("bat-")) {
            match batter.id.as_str() {
                "bat-0" | "bat-1" => batter.category = Category::Uncapped,
                "bat-5" | "bat-6" | "bat-7" => batter.overseas = true,
                _ => {}
            }
        }
        players
    }

    fn legal_xi_ids() -> Vec<String> {
        // wk, 4 bowlers, 2 all-rounders, 4 batters.
        let mut ids = vec!["wk".to_string()];
        ids.extend((0..4).map(|index| format!("bowler-{index}")));
        ids.extend((0..2).map(|index| format!("ar-{index}")));
        ids.extend((0..4).map(|index| format!("bat-{index}")));
        ids
    }

    #[test]
    fn accepts_a_legal_squad() {
        assert_eq!(validate_squad(&legal_squad()), Ok(()));
    }

    #[test]
    fn rejects_a_squad_that_is_not_fifteen() {
        let mut squad = legal_squad();
        squad.pop();
        assert_eq!(
            validate_squad(&squad),
            Err(SquadError::WrongSquadSize { found: 14 })
        );
    }

    #[test]
    fn rejects_a_duplicate_player() {
        let mut squad = legal_squad();
        squad[1] = squad[0].clone();
        assert_eq!(
            validate_squad(&squad),
            Err(SquadError::DuplicatePlayer("wk".to_string()))
        );
    }

    #[test]
    fn rejects_a_squad_over_the_purse() {
        let mut squad = legal_squad();
        squad[0].base_price = PURSE_LAKHS;
        assert_eq!(
            validate_squad(&squad),
            Err(SquadError::OverPurse {
                spent: PURSE_LAKHS + 1400
            })
        );
    }

    #[test]
    fn accepts_a_legal_xi() {
        assert_eq!(
            validate_starting_xi(&legal_squad(), &legal_xi_ids(), "bat-0", "bat-1"),
            Ok(())
        );
    }

    #[test]
    fn rejects_an_xi_without_a_wicket_keeper() {
        let mut ids = legal_xi_ids();
        ids[0] = "bat-4".to_string();
        assert_eq!(
            validate_starting_xi(&legal_squad(), &ids, "bat-0", "bat-1"),
            Err(SquadError::RoleMinimum {
                role: Role::WicketKeeper,
                found: 0
            })
        );
    }

    #[test]
    fn rejects_an_xi_with_too_few_bowlers() {
        // Swap two bowlers for batters: 2 bowlers left, with 2 all-rounders and 6 batters.
        let mut ids = legal_xi_ids();
        ids[1] = "bat-4".to_string();
        ids[2] = "bat-5".to_string();
        assert_eq!(
            validate_starting_xi(&legal_squad(), &ids, "bat-0", "bat-1"),
            Err(SquadError::RoleMinimum {
                role: Role::Bowler,
                found: 2
            })
        );
    }

    #[test]
    fn rejects_an_xi_with_too_few_all_rounders() {
        let mut ids = legal_xi_ids();
        ids[5] = "bat-4".to_string();
        assert_eq!(
            validate_starting_xi(&legal_squad(), &ids, "bat-0", "bat-1"),
            Err(SquadError::RoleMinimum {
                role: Role::AllRounder,
                found: 1
            })
        );
    }

    #[test]
    fn rejects_an_xi_with_too_few_batters() {
        // 2 batters, 3 wicket-keepers, 2 all-rounders and 4 bowlers.
        let mut squad = legal_squad();
        squad.push(player("wk2", Role::WicketKeeper, 100));
        squad.push(player("wk3", Role::WicketKeeper, 100));
        let mut ids = vec!["wk".to_string(), "wk2".to_string(), "wk3".to_string()];
        ids.extend((0..4).map(|index| format!("bowler-{index}")));
        ids.extend((0..2).map(|index| format!("ar-{index}")));
        ids.extend((0..2).map(|index| format!("bat-{index}")));
        assert_eq!(
            validate_starting_xi(&squad, &ids, "bat-0", "bat-1"),
            Err(SquadError::RoleMinimum {
                role: Role::Batter,
                found: 2
            })
        );
    }

    #[test]
    fn accepts_a_second_wicket_keeper_in_a_flex_slot() {
        let mut squad = legal_squad();
        squad.push(player("wk2", Role::WicketKeeper, 100));
        let mut ids = legal_xi_ids();
        ids[10] = "wk2".to_string();
        assert_eq!(validate_starting_xi(&squad, &ids, "bat-0", "bat-1"), Ok(()));
    }

    #[test]
    fn rejects_an_xi_with_five_overseas_players() {
        let mut squad = legal_squad();
        for index in 0..5 {
            squad.push(Player {
                overseas: true,
                ..player(&format!("os-{index}"), Role::Batter, 100)
            });
        }
        let mut ids = legal_xi_ids();
        // wk, 3 bowlers, 2 all-rounders, then the 5 overseas batters.
        ids.truncate(7);
        ids.remove(4);
        ids.extend((0..5).map(|index| format!("os-{index}")));
        assert_eq!(
            validate_starting_xi(&squad, &ids, "os-0", "os-1"),
            Err(SquadError::TooManyOverseas { found: 5 })
        );
    }

    #[test]
    fn rejects_an_xi_with_too_few_uncapped_players() {
        let mut ids = legal_xi_ids();
        ids[7] = "bat-4".to_string();
        ids[8] = "bat-6".to_string();
        assert_eq!(
            validate_starting_xi(&legal_squad(), &ids, "bat-2", "bat-3"),
            Err(SquadError::TooFewUncapped { found: 0 })
        );
    }

    #[test]
    fn rejects_a_player_outside_the_squad() {
        let mut ids = legal_xi_ids();
        ids[10] = "stranger".to_string();
        assert_eq!(
            validate_starting_xi(&legal_squad(), &ids, "bat-0", "bat-1"),
            Err(SquadError::NotInSquad("stranger".to_string()))
        );
    }

    #[test]
    fn rejects_a_captain_outside_the_xi() {
        assert_eq!(
            validate_starting_xi(&legal_squad(), &legal_xi_ids(), "nobody", "bat-1"),
            Err(SquadError::CaptainNotInXi)
        );
    }

    #[test]
    fn rejects_captain_and_vice_captain_being_the_same() {
        assert_eq!(
            validate_starting_xi(&legal_squad(), &legal_xi_ids(), "bat-0", "bat-0"),
            Err(SquadError::SameCaptainAndViceCaptain)
        );
    }
}
