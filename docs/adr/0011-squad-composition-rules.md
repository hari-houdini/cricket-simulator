# 0011: Squad composition rules, enforced by locking players

Status: accepted

An auction with only a purse and a size of 15 lets an owner finish with no wicket-keeper, or with eleven batters. That also left a squad with no legal starting XI, which blocked the round (`docs/game-design.md` Open Item 8). The owner chose a fixed composition instead.

**The rules.** A squad of 15 has at least 3 Batters, 2 Wicket-keepers, 2 All-rounders and 4 Bowlers. That is 11 places, and the other 4 are flex slots. At most 6 players are overseas, 5 to 6 are Indian capped (Marquee or Capped) and 4 to 5 are uncapped. The three groups partition the squad, so overseas players fill the remaining 4 to 6 places.

**Enforcement: lock, not reject at the end.** The auction checks a bid against the owner's squad, and a player who would break the rules is locked for that owner. The lock is a refusal reason on the bid, shown in the bid button's reason line. Checking only at the end would let an owner spend the purse on a squad that can never be legal. Each lock names its rule, so the owner never has to guess.

**The check.** After a hypothetical purchase, the squad must still be completable. Let `k` be the places left. The places owed to unmet role minimums must be at most `k`, and so must the places owed to unmet Indian capped and uncapped minimums. The remaining counts must also fit under the caps: overseas at most 6, Indian capped at most 6, uncapped at most 5. A place can serve one role and one group at once, so the two needs are compared separately, not added. The rule is the same in the mock API and the Rust core, and a contract test holds them together.

Consequences:

- The role minimums guarantee every finished squad has a legal starting XI, which closes Open Item 8.
- A lot can be locked for every owner, which sends it to the unsold pool. Late in the auction the players left may not satisfy an owner's rules at all. That stuck state is an open item, alongside purse exhaustion.
- The player seed, the zod schema and the Rust model now carry `overseas`. The flags were tagged from memory, like the rest of the seed (see its `source` note). Nationality is a fact about real people, so each flag must be checked against a source before release, since a wrong flag changes who can buy whom.
- The mock API and the Rust auction refuse a locked bid with the `squad-rule` reason, from the same rule in `squad-composition.ts` and `squad_rules.rs`. System squads for franchises with no owner are still filled by their own logic and do not yet follow the squad rules. That is a follow-up.
- The UI shows the rules in three places: a floating rules button reachable from every lobby screen, the lock reason on the lot, and each owner's squad in the drawer, with its progress against the rules.
