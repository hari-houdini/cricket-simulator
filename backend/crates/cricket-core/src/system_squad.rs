//! System squads and the strongest legal XI (GLOSSARY.md, System squad; docs/game-design.md
//! sections 2 and 4).
//!
//! A franchise with no owner is filled automatically, so every season has all 10 franchises. The
//! same selection gives an owner who saved no XI their default XI.

use crate::models::{Player, Role};
use crate::seed::GameRng;
use crate::squad::{SQUAD_SIZE, XI_SIZE, xi_composition_error};
use crate::squad_rules;

/// Why a system squad cannot be filled from the pool.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SystemSquadError {
    /// Fewer than 15 players the squad rules allow are left in the pool.
    NotEnoughPlayers { franchise_id: String, found: usize },
    /// The squad the rules allow cannot field a legal starting XI.
    NoLegalXi { franchise_id: String },
}

/// The squad role minimums in the order a system squad fills them: scarcest role first.
const SCARCE_FIRST: [(Role, usize); 4] = [
    (Role::WicketKeeper, 2),
    (Role::AllRounder, 2),
    (Role::Bowler, 4),
    (Role::Batter, 3),
];

/// A player's overall strength for ordering. Each rating is 0 to 100, so the sum is 0 to 300.
///
/// @param player - The player to rate.
/// @returns The sum of the batting, bowling and fielding ratings.
fn overall(player: &Player) -> u32 {
    u32::from(player.batting) + u32::from(player.bowling) + u32::from(player.fielding)
}

/// Walks every way to choose `XI_SIZE` players from a squad, remembering the strongest legal one.
fn search_xi(
    squad: &[Player],
    start: usize,
    chosen: &mut Vec<usize>,
    best: &mut Option<(u32, Vec<usize>)>,
) {
    if chosen.len() == XI_SIZE {
        let xi: Vec<&Player> = chosen.iter().map(|&index| &squad[index]).collect();
        if xi_composition_error(&xi).is_none() {
            let strength: u32 = xi.iter().map(|player| overall(player)).sum();
            if best.as_ref().is_none_or(|(top, _)| strength > *top) {
                *best = Some((strength, chosen.clone()));
            }
        }
        return;
    }
    for index in start..squad.len() {
        chosen.push(index);
        search_xi(squad, index + 1, chosen, best);
        chosen.pop();
    }
}

/// Picks the strongest legal starting XI from a squad.
///
/// Every way to pick 11 of the squad is checked against the XI rules (role minimums, at most 4
/// overseas, at least 2 uncapped Indian players), and the strongest legal one wins. It is returned
/// in batting order (best batter first). A squad is 15 players, so the search is small.
///
/// @param squad - The squad to pick from.
/// @returns The 11 player IDs in batting order, or `None` if the squad has no legal XI.
pub fn strongest_legal_xi(squad: &[Player]) -> Option<Vec<String>> {
    if squad.len() < XI_SIZE {
        return None;
    }
    let mut best = None;
    search_xi(squad, 0, &mut Vec::with_capacity(XI_SIZE), &mut best);
    let (_, indices) = best?;
    let mut chosen: Vec<&Player> = indices.into_iter().map(|index| &squad[index]).collect();
    chosen.sort_by(|a, b| {
        u32::from(b.batting)
            .cmp(&u32::from(a.batting))
            .then_with(|| a.id.cmp(&b.id))
    });
    Some(chosen.into_iter().map(|player| player.id.clone()).collect())
}

/// Lists every legal XI in a squad, as indices, for {@link random_legal_xi}.
fn collect_xis(
    squad: &[Player],
    start: usize,
    chosen: &mut Vec<usize>,
    found: &mut Vec<Vec<usize>>,
) {
    if chosen.len() == XI_SIZE {
        let xi: Vec<&Player> = chosen.iter().map(|&index| &squad[index]).collect();
        if xi_composition_error(&xi).is_none() {
            found.push(chosen.clone());
        }
        return;
    }
    for index in start..squad.len() {
        chosen.push(index);
        collect_xis(squad, index + 1, chosen, found);
        chosen.pop();
    }
}

/// Picks a legal starting XI at random, as the game does for an owner who ran out of time.
///
/// Every legal XI is equally likely. The result is in batting order (best batter first).
///
/// @param squad - The squad to pick from.
/// @param rng - The seeded random source.
/// @returns The 11 player IDs in batting order, or `None` if the squad has no legal XI.
pub fn random_legal_xi(squad: &[Player], rng: &mut GameRng) -> Option<Vec<String>> {
    let mut found = Vec::new();
    collect_xis(squad, 0, &mut Vec::with_capacity(XI_SIZE), &mut found);
    if found.is_empty() {
        return None;
    }
    let pick = rng.below(u32::try_from(found.len()).unwrap_or(u32::MAX)) as usize;
    let mut chosen: Vec<&Player> = found[pick].iter().map(|&index| &squad[index]).collect();
    chosen.sort_by(|a, b| {
        u32::from(b.batting)
            .cmp(&u32::from(a.batting))
            .then_with(|| a.id.cmp(&b.id))
    });
    Some(chosen.into_iter().map(|player| player.id.clone()).collect())
}

/// Fills a system squad from the pool, strongest first, taking a player only if the squad rules
/// allow it (docs/adr/0011-squad-composition-rules.md): the same bid-time lock the owners face.
/// Players picked are removed from `pool`. The squad must also field a legal starting XI.
///
/// @param franchise_id - The franchise with no owner.
/// @param pool - The players still available. Players picked for this squad are removed.
/// @returns The 15 players, in pick order.
/// @throws Returns a {@link SystemSquadError} if the pool cannot supply a legal squad.
pub fn fill_system_squad(
    franchise_id: &str,
    pool: &mut Vec<Player>,
) -> Result<Vec<Player>, SystemSquadError> {
    let mut ranked: Vec<usize> = (0..pool.len()).collect();
    ranked.sort_by(|&a, &b| {
        overall(&pool[b])
            .cmp(&overall(&pool[a]))
            .then_with(|| pool[a].id.cmp(&pool[b].id))
    });
    let mut picked: Vec<Player> = Vec::with_capacity(SQUAD_SIZE);
    let mut taken: Vec<usize> = Vec::with_capacity(SQUAD_SIZE);
    // Role minimums first, scarcest role first, so a system squad leaves wicket-keepers for the
    // others. Then the flex places go to the strongest players who are not wicket-keepers.
    for (role, minimum) in SCARCE_FIRST {
        for &index in &ranked {
            if picked.iter().filter(|player| player.role == role).count() >= minimum {
                break;
            }
            if !taken.contains(&index)
                && pool[index].role == role
                && squad_rules::lock(&picked, &pool[index]).is_none()
            {
                picked.push(pool[index].clone());
                taken.push(index);
            }
        }
    }
    for &index in &ranked {
        if picked.len() == SQUAD_SIZE {
            break;
        }
        if !taken.contains(&index)
            && pool[index].role != Role::WicketKeeper
            && squad_rules::lock(&picked, &pool[index]).is_none()
        {
            picked.push(pool[index].clone());
            taken.push(index);
        }
    }
    if picked.len() < SQUAD_SIZE {
        return Err(SystemSquadError::NotEnoughPlayers {
            franchise_id: franchise_id.to_string(),
            found: picked.len(),
        });
    }
    if strongest_legal_xi(&picked).is_none() {
        return Err(SystemSquadError::NoLegalXi {
            franchise_id: franchise_id.to_string(),
        });
    }
    taken.sort_unstable_by(|a, b| b.cmp(a));
    for index in taken {
        pool.remove(index);
    }
    Ok(picked)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Category;
    use crate::squad::validate_starting_xi;

    fn player(id: &str, role: Role, rating: u8) -> Player {
        Player {
            id: id.to_string(),
            name: id.to_string(),
            franchise_id: None,
            role,
            category: Category::Capped,
            retired: false,
            overseas: false,
            batting: rating,
            bowling: rating,
            fielding: rating,
            base_price: 100,
            trouble_rating: 0,
        }
    }

    /// A pool with every role, and some uncapped and overseas players.
    fn mixed_pool(size: usize) -> Vec<Player> {
        let roles = [
            Role::Batter,
            Role::Bowler,
            Role::AllRounder,
            Role::Batter,
            Role::WicketKeeper,
            Role::Bowler,
        ];
        (0..size)
            .map(|index| Player {
                category: if index % 3 == 0 {
                    Category::Uncapped
                } else {
                    Category::Capped
                },
                overseas: index % 5 == 0 && index % 3 != 0,
                ..player(
                    &format!("p{index:03}"),
                    roles[index % roles.len()],
                    (index % 90) as u8 + 10,
                )
            })
            .collect()
    }

    #[test]
    fn the_strongest_xi_is_legal_and_has_eleven_players() {
        let mut pool = mixed_pool(300);
        let squad = fill_system_squad("csk", &mut pool).expect("squad fills");
        let ids = strongest_legal_xi(&squad).expect("a legal XI exists");
        assert_eq!(ids.len(), XI_SIZE);
        validate_starting_xi(&squad, &ids, &ids[0], &ids[1])
            .expect("the XI passes the squad rules");
    }

    #[test]
    fn a_random_legal_xi_is_legal_repeatable_and_varies_with_the_seed() {
        use crate::seed::seed_from;
        let mut pool = mixed_pool(300);
        let squad = fill_system_squad("csk", &mut pool).expect("squad fills");
        let first = random_legal_xi(&squad, &mut GameRng::from_seed(seed_from(&["a"])))
            .expect("a legal XI exists");
        let again = random_legal_xi(&squad, &mut GameRng::from_seed(seed_from(&["a"])))
            .expect("a legal XI exists");
        assert_eq!(first, again);
        validate_starting_xi(&squad, &first, &first[0], &first[1]).expect("legal");
        let differs = (0..8).any(|n| {
            let label = n.to_string();
            random_legal_xi(&squad, &mut GameRng::from_seed(seed_from(&[&label])))
                != Some(first.clone())
        });
        assert!(differs);
    }

    #[test]
    fn no_random_xi_from_a_squad_without_one() {
        use crate::seed::seed_from;
        assert_eq!(
            random_legal_xi(&mixed_pool(10), &mut GameRng::from_seed(seed_from(&["a"]))),
            None
        );
    }

    #[test]
    fn no_xi_without_a_wicket_keeper() {
        let squad: Vec<Player> = mixed_pool(15)
            .into_iter()
            .filter(|player| player.role != Role::WicketKeeper)
            .collect();
        assert_eq!(strongest_legal_xi(&squad), None);
    }

    #[test]
    fn no_xi_from_fewer_than_eleven_players() {
        assert_eq!(strongest_legal_xi(&mixed_pool(10)), None);
    }

    #[test]
    fn no_xi_when_the_rules_cannot_be_met_together() {
        // 15 capped batters and keepers: no all-rounders or bowlers.
        let squad: Vec<Player> = (0..15)
            .map(|index| {
                if index < 3 {
                    player(&format!("wk{index}"), Role::WicketKeeper, 50)
                } else {
                    player(&format!("bat{index}"), Role::Batter, 50)
                }
            })
            .collect();
        assert_eq!(strongest_legal_xi(&squad), None);
    }

    #[test]
    fn the_strongest_xi_is_the_strongest_legal_one() {
        let mut pool = mixed_pool(300);
        let squad = fill_system_squad("csk", &mut pool).expect("squad fills");
        let ids = strongest_legal_xi(&squad).expect("a legal XI exists");
        let strength = |ids: &[String]| -> u32 {
            squad
                .iter()
                .filter(|player| ids.contains(&player.id))
                .map(overall)
                .sum()
        };
        // Swapping any XI player for a bench player never gives a stronger legal XI.
        let bench: Vec<&Player> = squad.iter().filter(|p| !ids.contains(&p.id)).collect();
        for out in &ids {
            for replacement in &bench {
                let swapped: Vec<String> = ids
                    .iter()
                    .map(|id| {
                        if id == out {
                            replacement.id.clone()
                        } else {
                            id.clone()
                        }
                    })
                    .collect();
                if validate_starting_xi(&squad, &swapped, &swapped[0], &swapped[1]).is_ok() {
                    assert!(strength(&swapped) <= strength(&ids));
                }
            }
        }
    }

    #[test]
    fn a_filled_system_squad_is_fifteen_distinct_players_that_obey_the_squad_rules() {
        let mut pool = mixed_pool(300);
        let squad = fill_system_squad("csk", &mut pool).expect("squad fills");
        assert_eq!(squad.len(), SQUAD_SIZE);
        let mut ids: Vec<&str> = squad.iter().map(|player| player.id.as_str()).collect();
        ids.sort_unstable();
        ids.dedup();
        assert_eq!(ids.len(), SQUAD_SIZE);
        // Rebuilding the squad one player at a time never meets a lock.
        let mut built: Vec<Player> = Vec::new();
        for player in &squad {
            assert_eq!(squad_rules::lock(&built, player), None);
            built.push(player.clone());
        }
    }

    #[test]
    fn filled_players_leave_the_pool() {
        let mut pool = mixed_pool(300);
        let squad = fill_system_squad("csk", &mut pool).expect("squad fills");
        assert_eq!(pool.len(), 300 - SQUAD_SIZE);
        assert!(
            squad
                .iter()
                .all(|picked| !pool.iter().any(|left| left.id == picked.id))
        );
    }

    #[test]
    fn a_pool_the_rules_cannot_use_cannot_fill_a_squad() {
        // Only batters: the role minimums can never be met.
        let mut pool: Vec<Player> = (0..40)
            .map(|index| player(&format!("bat{index}"), Role::Batter, 50))
            .collect();
        let before = pool.len();
        assert!(matches!(
            fill_system_squad("csk", &mut pool),
            Err(SystemSquadError::NotEnoughPlayers { .. })
        ));
        assert_eq!(pool.len(), before);
    }
}
