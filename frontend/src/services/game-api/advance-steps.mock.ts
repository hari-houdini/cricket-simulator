import {
  LEAGUE_MATCHES,
  LEAGUE_ROUNDS,
  MATCH_INTERVAL_MS,
} from "../../shared/const/league.const";
import { LAST_ROUND } from "../../shared/const/lobby.const";
import { XI_SELECTION_SECONDS } from "../../shared/const/squad.const";
import type { GameApi } from "../../shared/types/game-api.types";

/** Steps in the league and the playoffs, one match per step. */
export const SEASON_STEPS = LEAGUE_MATCHES + (LAST_ROUND - LEAGUE_ROUNDS);

/** The league matches in one round. */
export const ROUND_MATCHES = LEAGUE_MATCHES / LEAGUE_ROUNDS;

/** The playoff matches, one per step. */
export const PLAYOFF_STEPS = LAST_ROUND - LEAGUE_ROUNDS;

/**
 * Plays a number of matches, one step each. The season moves on the server clock, so each step
 * moves the test's clock forward by one interval and then reads the lobby, which settles the step
 * that has come due. The first read starts the clock and plays nothing. If XI selection is still
 * open, its clock is run out first, so the game fills and locks the XIs nobody locked.
 *
 * @param api - The game API under test.
 * @param code - The lobby code.
 * @param steps - How many matches to play.
 * @param advanceClock - Moves the test's clock forward by the given milliseconds.
 */
export async function advanceMatches(
  api: GameApi,
  code: string,
  steps: number,
  advanceClock: (ms: number) => void,
): Promise<void> {
  let lobby = await api.getLobby(code);
  const admin = lobby.owners[0]?.guestId;
  if (admin && lobby.phase === "auction-ended") {
    lobby = await api.proceed({ code, guestId: admin });
  }
  if (lobby.phase === "xi-selection" && lobby.xiDeadlineMs !== null) {
    // Nobody locked: let the XI clock run out, so the game fills and locks every XI.
    advanceClock(XI_SELECTION_SECONDS * 1000 + 1);
    lobby = await api.getLobby(code);
  }
  if (admin && lobby.phase === "xis-locked") {
    await api.proceed({ code, guestId: admin });
  }
  for (let step = 0; step < steps; step += 1) {
    if (admin && lobby.phase === "league-ended") {
      // The league is over: the admin starts the playoffs, as the lobby waits for them to.
      lobby = await api.proceed({ code, guestId: admin });
    }
    advanceClock(MATCH_INTERVAL_MS);
    lobby = await api.getLobby(code);
  }
}
