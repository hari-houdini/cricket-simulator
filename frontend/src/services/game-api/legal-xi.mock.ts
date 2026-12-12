import type { Player } from "../../shared/types/player.types";
import { defaultStartingXi } from "../../shared/utils/default-xi";

/**
 * The strongest legal starting XI for a squad, for tests and debug scenarios
 * that need an owner to have saved one. Throws when the squad cannot field a
 * legal XI, so a broken fixture fails loudly.
 *
 * @param players - The owner's squad.
 * @returns The ids in batting order, with the first two as captain and vice-captain.
 */
export function legalXiSelection(players: readonly Player[]) {
  const selection = defaultStartingXi(players);
  if (!selection) {
    throw new Error("The squad cannot make a legal starting XI.");
  }
  return selection;
}
