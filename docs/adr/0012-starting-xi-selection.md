# 0012: Starting XI selection phase

Status: accepted (design); the effect of the impact player is open.

Implementation status: built in the frontend, the mock API and the Rust backend. The auction ends on an `auction-ended` waiting screen, and the lobby admin, its first owner, opens `xi-selection`, which starts the 2:00 clock. When every XI is locked, or the clock runs out, the lobby waits on an `xis-locked` screen until the admin starts the league. The same pattern holds after the league: the last league match moves the lobby to a `league-ended` screen with the final table, and the admin starts the playoffs. Only the admin can move the lobby past any of these screens (`POST /api/lobbies/:code/proceed`, `NotAdminError` otherwise). Every other owner waits and sees who they are waiting for. A lobby whose admin never returns stays on the waiting screen; an admin handoff is still to build. The lobby reports `xiDeadlineMs` and `xiLocked`. XI selection ends when every owner has locked, or at the 2:00 deadline, when the game fills each unlocked XI with a random legal one seeded by the lobby and owner. Still to build: hiding unlocked XIs from other owners and showing locked ones in the lobby, and the impact player's effect in a match.

## Context

The starting XI used to be saved at any time and locked after the first match. The design now has a dedicated selection phase after the auction, new XI rules and a 12th impact player.

## Decision

- **Rules.** The XI needs at least 3 Batters, 1 Wicket-keeper, 2 All-rounders and 3 Bowlers (9 reserved places, 2 flex), at most 4 overseas players and at least 2 uncapped Indian players. This replaces "exactly one wicket-keeper and at least 4 bowling options".
- **Order.** The XI is an ordered list, the batting order. The impact player is 12th.
- **Phase.** The lobby gets a phase `xi-selection` between `auction` and `league`. It starts when the auction ends and runs a 2:00 timer for all owners at once. An owner locks to finish early.
- **Timeout.** The server locks every owner who has not locked. Existing picks stay. Empty places are filled at random from the squad, legally, seeded from the lobby code so the result is reproducible (ADR 0005: time and randomness are inputs).
- **Visibility.** A locked XI is visible to the other owners. An unlocked one is not, so nobody can copy a pick that is still changing.
- **Lock is final** except for the free substitution, which keeps its rules.

## Consequences

- The squad rules (ADR 0011) do not guarantee a legal XI any more. Open Item 11 in `docs/game-design.md` records the gap and the options.
- The impact player is stored and shown, but how they enter a match is undecided (Open Item 10), so the simulator ignores them for now.
- The Rust core and the mock API need an `xi-selection` phase, a deadline, a lock action, the random fill, and refusals for an illegal or already-locked XI. The frontend needs the selection screen, whose layout is chosen in `prototypes/playing-11/`.
