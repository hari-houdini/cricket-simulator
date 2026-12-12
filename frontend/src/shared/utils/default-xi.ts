import type { Player } from "../types/player.types";
import type { StartingXi } from "../types/squad.types";
import { completeXi } from "./xi-composition";

/**
 * Picks a starting XI for an owner who saved none, so the league can still be
 * played: the strongest legal XI under the XI rules (`docs/game-design.md`
 * section 4). The first two players become captain and vice-captain. The
 * timeout fill during XI selection keeps the owner's own picks and fills the
 * rest at random; this fallback is the strongest XI instead.
 *
 * The squad rules do not on their own guarantee a legal XI exists (Open Item 11),
 * so this can return null.
 *
 * @param squad - The owner's squad.
 * @returns A legal starting XI, or null when the squad cannot field one.
 */
export function defaultStartingXi(squad: readonly Player[]): StartingXi | null {
  const playerIds = completeXi(squad, []);
  if (!playerIds) {
    return null;
  }
  // The XI has exactly XI_SIZE players here, so the first two always exist.
  const [captainId, viceCaptainId] = playerIds as [string, string];
  return { playerIds, captainId, viceCaptainId };
}
