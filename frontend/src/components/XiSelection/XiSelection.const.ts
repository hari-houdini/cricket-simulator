import type { PlayerRole } from "../../shared/types/player.types";

/** Plural role names for the rules strip. */
export const PLAYER_ROLE_LABELS_PLURAL = {
  batter: "Batters",
  "wicket-keeper": "Keepers",
  "all-rounder": "All-rounders",
  bowler: "Bowlers",
} as const satisfies Record<PlayerRole, string>;

/** Short role marks on a tile. */
export const ROLE_SHORT = {
  batter: "BAT",
  "wicket-keeper": "WK",
  "all-rounder": "AR",
  bowler: "BWL",
} as const satisfies Record<PlayerRole, string>;

/** The seconds in the last stretch when the clock turns urgent. */
export const XI_LOW_SECONDS = 20;

/**
 * The text of a tile's position badge: the batting position, or `IP` for the impact player.
 *
 * @param position - Batting position from 1, or null for the impact player.
 * @returns The badge text.
 */
export function positionBadge(position: number | null): string {
  return position === null ? "IP" : String(position);
}
