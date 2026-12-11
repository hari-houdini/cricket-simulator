//! Squad composition rules (docs/adr/0011-squad-composition-rules.md).
//!
//! A squad of 15 must hold at least 3 Batters, 2 Wicket-keepers, 2 All-rounders and 4 Bowlers
//! (11 reserved places), leaving 4 flex slots. It holds at most 6 overseas players, 5 to 6
//! Indian capped players and 4 to 5 uncapped players. The auction enforces this by locking a
//! player a squad can no longer take, at bid time. The functions here are pure and mirror
//! `frontend/src/shared/utils/squad-composition.ts`.

use crate::models::{Category, Player, Role};
use crate::squad::SQUAD_SIZE;

/// The fewest players a squad holds in each role, in rule order.
pub const ROLE_MINIMUMS: [(Role, usize); 4] = [
    (Role::Batter, 3),
    (Role::WicketKeeper, 2),
    (Role::AllRounder, 2),
    (Role::Bowler, 4),
];

/// The most overseas players a squad can hold. A hard cap.
pub const OVERSEAS_MAX: usize = 6;
/// The fewest Indian capped players a squad holds.
pub const INDIAN_CAPPED_MIN: usize = 5;
/// The most Indian capped players a squad can hold.
pub const INDIAN_CAPPED_MAX: usize = 6;
/// The fewest uncapped players a squad holds.
pub const UNCAPPED_MIN: usize = 4;
/// The most uncapped players a squad can hold.
pub const UNCAPPED_MAX: usize = 5;

/// The three origin groups. Every player is in exactly one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Group {
    /// Not eligible for India, whatever the category.
    Overseas,
    /// An Indian player in the Marquee or Capped category.
    IndianCapped,
    /// An Indian player in the Uncapped category.
    Uncapped,
}

/// Why a player is locked for an owner.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SquadLock {
    /// The squad is already at this group's cap.
    GroupCap(Group),
    /// The role's minimum is met and no flex slot is left to spend on it.
    Role(Role),
    /// The places left are kept for Indian capped or uncapped players still needed.
    Reserved,
}

/// Returns the origin group a player counts in. Overseas wins over the category.
///
/// @param player - The player to place.
/// @returns The player's one group.
pub fn group_of(player: &Player) -> Group {
    if player.overseas {
        Group::Overseas
    } else if player.category == Category::Uncapped {
        Group::Uncapped
    } else {
        Group::IndianCapped
    }
}

/// Counts the squad's players in a group.
fn in_group(squad: &[Player], group: Group) -> usize {
    squad.iter().filter(|p| group_of(p) == group).count()
}

/// Counts the squad's players in a role.
fn in_role(squad: &[Player], role: Role) -> usize {
    squad.iter().filter(|p| p.role == role).count()
}

/// Places still owed to role minimums, counting `extra` as one more player of that role.
fn role_shortfall(squad: &[Player], extra: Role) -> usize {
    ROLE_MINIMUMS
        .iter()
        .map(|&(role, min)| {
            let have = in_role(squad, role) + usize::from(role == extra);
            min.saturating_sub(have)
        })
        .sum()
}

/// Decides whether a squad may still buy a player.
///
/// A player is locked when the squad is at a group cap, or when buying them would leave fewer
/// places than the role minimums, or the Indian capped and uncapped minimums, still need. The
/// two minimum checks are separate, because one place can serve one role and one group at once.
/// A full squad returns `None`: that is a full squad, not a lock.
///
/// @param squad - The owner's squad now.
/// @param player - The player on the lot.
/// @returns Why the player is locked, or `None` when the owner may bid.
pub fn lock(squad: &[Player], player: &Player) -> Option<SquadLock> {
    if squad.len() >= SQUAD_SIZE {
        return None;
    }
    let group = group_of(player);
    let cap = match group {
        Group::Overseas => OVERSEAS_MAX,
        Group::IndianCapped => INDIAN_CAPPED_MAX,
        Group::Uncapped => UNCAPPED_MAX,
    };
    if in_group(squad, group) >= cap {
        return Some(SquadLock::GroupCap(group));
    }
    let places_after = SQUAD_SIZE - squad.len() - 1;
    if role_shortfall(squad, player.role) > places_after {
        return Some(SquadLock::Role(player.role));
    }
    let capped = in_group(squad, Group::IndianCapped) + usize::from(group == Group::IndianCapped);
    let uncapped = in_group(squad, Group::Uncapped) + usize::from(group == Group::Uncapped);
    let owed = INDIAN_CAPPED_MIN.saturating_sub(capped) + UNCAPPED_MIN.saturating_sub(uncapped);
    if owed > places_after {
        return Some(SquadLock::Reserved);
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    fn p(role: Role, group: Group) -> Player {
        Player {
            id: "x".to_string(),
            name: "x".to_string(),
            franchise_id: None,
            role,
            category: if group == Group::Uncapped {
                Category::Uncapped
            } else {
                Category::Capped
            },
            retired: false,
            overseas: group == Group::Overseas,
            batting: 50,
            bowling: 50,
            fielding: 50,
            base_price: 100,
            trouble_rating: 0,
        }
    }

    fn squad(rows: &[(Role, Group, usize)]) -> Vec<Player> {
        rows.iter()
            .flat_map(|&(role, group, n)| (0..n).map(move |_| p(role, group)))
            .collect()
    }

    #[test]
    fn overseas_wins_over_the_category() {
        let mut marquee = p(Role::Batter, Group::Overseas);
        marquee.category = Category::Marquee;
        assert_eq!(group_of(&marquee), Group::Overseas);
        assert_eq!(
            group_of(&p(Role::Batter, Group::IndianCapped)),
            Group::IndianCapped
        );
        assert_eq!(group_of(&p(Role::Batter, Group::Uncapped)), Group::Uncapped);
    }

    #[test]
    fn a_new_squad_can_buy_anyone() {
        assert_eq!(lock(&[], &p(Role::Bowler, Group::Overseas)), None);
    }

    #[test]
    fn a_group_at_its_cap_is_locked() {
        let six = squad(&[(Role::Batter, Group::Overseas, 6)]);
        assert_eq!(
            lock(&six, &p(Role::Bowler, Group::Overseas)),
            Some(SquadLock::GroupCap(Group::Overseas))
        );
        let five = squad(&[(Role::Batter, Group::Uncapped, 5)]);
        assert_eq!(
            lock(&five, &p(Role::Bowler, Group::Uncapped)),
            Some(SquadLock::GroupCap(Group::Uncapped))
        );
        let capped = squad(&[(Role::Batter, Group::IndianCapped, 6)]);
        assert_eq!(
            lock(&capped, &p(Role::Bowler, Group::IndianCapped)),
            Some(SquadLock::GroupCap(Group::IndianCapped))
        );
    }

    #[test]
    fn a_role_at_its_minimum_locks_once_no_flex_slot_is_left() {
        // 13 bought, 2 left, owing 1 Wicket-keeper and 1 All-rounder.
        let spent = squad(&[
            (Role::Batter, Group::IndianCapped, 3),
            (Role::Bowler, Group::Uncapped, 4),
            (Role::Bowler, Group::Overseas, 4),
            (Role::WicketKeeper, Group::IndianCapped, 1),
            (Role::AllRounder, Group::Overseas, 1),
        ]);
        assert_eq!(
            lock(&spent, &p(Role::Batter, Group::IndianCapped)),
            Some(SquadLock::Role(Role::Batter))
        );
        assert_eq!(lock(&spent, &p(Role::WicketKeeper, Group::Overseas)), None);
    }

    #[test]
    fn a_flex_slot_left_keeps_the_role_open() {
        let some = squad(&[
            (Role::Batter, Group::IndianCapped, 3),
            (Role::Bowler, Group::Uncapped, 4),
            (Role::WicketKeeper, Group::IndianCapped, 2),
            (Role::AllRounder, Group::Overseas, 2),
        ]);
        assert_eq!(lock(&some, &p(Role::Batter, Group::Overseas)), None);
    }

    #[test]
    fn the_places_left_are_kept_for_the_indian_minimums() {
        // 12 bought: IC 5, OS 6, UC 1. Owes 3 uncapped with 3 places left.
        let held = squad(&[
            (Role::Batter, Group::IndianCapped, 3),
            (Role::WicketKeeper, Group::IndianCapped, 2),
            (Role::AllRounder, Group::Overseas, 2),
            (Role::Bowler, Group::Overseas, 4),
            (Role::Bowler, Group::Uncapped, 1),
        ]);
        assert_eq!(
            lock(&held, &p(Role::Bowler, Group::IndianCapped)),
            Some(SquadLock::Reserved)
        );
        assert_eq!(lock(&held, &p(Role::Bowler, Group::Uncapped)), None);
    }

    #[test]
    fn a_full_squad_is_not_a_lock() {
        let full = squad(&[
            (Role::Batter, Group::IndianCapped, 3),
            (Role::WicketKeeper, Group::IndianCapped, 2),
            (Role::AllRounder, Group::Uncapped, 2),
            (Role::Bowler, Group::Uncapped, 2),
            (Role::Bowler, Group::Overseas, 6),
        ]);
        assert_eq!(full.len(), 15);
        assert_eq!(lock(&full, &p(Role::Batter, Group::IndianCapped)), None);
    }
}
