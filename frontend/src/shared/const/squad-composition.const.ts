import { SQUAD_SIZE } from "./auction.const";
import type { PLAYER_ROLES } from "./player.const";

/**
 * The three origin groups every squad player belongs to, exactly one each. A
 * player who is not eligible for India is `overseas` whatever the category.
 * An Indian player is `indian-capped` when the category is Marquee or Capped,
 * and `uncapped` otherwise (`docs/adr/0011-squad-composition-rules.md`).
 */
export const PLAYER_GROUPS = ["overseas", "indian-capped", "uncapped"] as const;

/** A group's name in words, so a chip never relies on an abbreviation. */
export const PLAYER_GROUP_LABELS = {
  overseas: "Overseas",
  "indian-capped": "Indian capped",
  uncapped: "Uncapped",
} as const satisfies Record<(typeof PLAYER_GROUPS)[number], string>;

/** A group's two-letter mark for a slot, always paired with the full label. */
export const PLAYER_GROUP_MARKS = {
  overseas: "OS",
  "indian-capped": "IC",
  uncapped: "UC",
} as const satisfies Record<(typeof PLAYER_GROUPS)[number], string>;

/** The roles in the order the rules list them, which is also the display order. */
export const SQUAD_ROLE_ORDER = [
  "batter",
  "wicket-keeper",
  "all-rounder",
  "bowler",
] as const satisfies readonly (typeof PLAYER_ROLES)[number][];

/**
 * The fewest players a squad must hold in each role: 3 Batters, 2
 * Wicket-keepers, 2 All-rounders and 4 Bowlers. These are the 11 reserved
 * places (`docs/game-design.md` section 4).
 */
export const ROLE_MINIMUMS = {
  batter: 3,
  "wicket-keeper": 2,
  "all-rounder": 2,
  bowler: 4,
} as const satisfies Record<(typeof PLAYER_ROLES)[number], number>;

/** The 11 places reserved by role. */
export const RESERVED_ROLE_PLACES = Object.values(ROLE_MINIMUMS).reduce(
  (total, minimum) => total + minimum,
  0,
);

/** Places left for any role, for the owner's own strategy: 4 of 15. */
export const FLEX_SLOTS = SQUAD_SIZE - RESERVED_ROLE_PLACES;

/**
 * The fewest and most players a squad holds in each group. Overseas has a hard
 * cap of 6 and no minimum of its own, because Indian capped and uncapped
 * minimums already leave it 4 to 6 places.
 */
export const GROUP_LIMITS = {
  overseas: { min: 0, max: 6 },
  "indian-capped": { min: 5, max: 6 },
  uncapped: { min: 4, max: 5 },
} as const satisfies Record<
  (typeof PLAYER_GROUPS)[number],
  { readonly min: number; readonly max: number }
>;

/** A role's short mark for a slot, always paired with the full label. */
export const ROLE_MARKS = {
  batter: "BAT",
  "wicket-keeper": "WK",
  "all-rounder": "AR",
  bowler: "BWL",
} as const satisfies Record<(typeof PLAYER_ROLES)[number], string>;

/**
 * Places in the squad kept for Indian capped and uncapped players: the 5 and 4
 * minimums. The rest of the squad, 6 places, is open to any group.
 */
export const INDIAN_PLACES =
  GROUP_LIMITS["indian-capped"].min + GROUP_LIMITS.uncapped.min;
