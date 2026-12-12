import type { Player } from "../../shared/types/player.types";
import type { Squad } from "../../shared/types/squad.types";

/**
 * Builds one story player. Uncapped players carry the uncapped base price, so the schema's
 * price-follows-category rule holds.
 *
 * @param id - The player's id.
 * @param role - The player's role.
 * @param category - The player's category.
 * @returns A valid player.
 */
function player(
  id: string,
  role: Player["role"],
  category: Player["category"] = "capped",
): Player {
  return {
    id,
    name: `Player ${id.toUpperCase()}`,
    franchiseId: "csk",
    role,
    category,
    retired: false,
    overseas: false,
    batting: 60,
    bowling: 60,
    fielding: 60,
    basePrice:
      category === "uncapped" ? 30 : category === "marquee" ? 200 : 100,
  };
}

/**
 * A squad of 15 with a legal XI saved, three on the bench, and the one substitution still
 * available. The XI is p1 to p11, so p12 to p15 are the bench.
 */
export const substitutionSquad: Squad = {
  guestId: "asha",
  players: [
    player("p1", "batter"),
    player("p2", "batter"),
    player("p3", "batter"),
    player("p4", "wicket-keeper"),
    player("p5", "all-rounder"),
    player("p6", "all-rounder"),
    player("p7", "bowler"),
    player("p8", "bowler"),
    player("p9", "bowler"),
    player("p10", "batter", "uncapped"),
    player("p11", "bowler", "uncapped"),
    player("p12", "bowler"),
    player("p13", "batter"),
    player("p14", "wicket-keeper"),
    player("p15", "all-rounder"),
  ],
  startingXi: {
    playerIds: [
      "p1",
      "p2",
      "p3",
      "p4",
      "p5",
      "p6",
      "p7",
      "p8",
      "p9",
      "p10",
      "p11",
    ],
    captainId: "p1",
    viceCaptainId: "p2",
    impactPlayerId: null,
  },
  locked: true,
  substitutionUsed: false,
};
