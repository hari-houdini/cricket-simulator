/**
 * Players in the starting XI. The XI is drawn from the 15-player squad
 * (`docs/game-design.md` section 4).
 */
export const XI_SIZE = 11;

/**
 * The fewest players of each role in the starting XI: 9 of the 11 places are
 * reserved, and the other {@link XI_FLEX_SLOTS} are flex slots for any role
 * (`docs/game-design.md` section 4, ADR 0012).
 */
export const XI_ROLE_MINIMUMS = {
  batter: 3,
  "wicket-keeper": 1,
  "all-rounder": 2,
  bowler: 3,
} as const;

/** Places in the XI that any role can fill, after the role minimums. */
export const XI_FLEX_SLOTS = 2;

/** The most overseas players in the starting XI. */
export const XI_MAX_OVERSEAS = 4;

/** The fewest uncapped Indian players in the starting XI. */
export const XI_MIN_UNCAPPED = 2;

/** Seconds every owner has to lock a starting XI once the auction ends. */
export const XI_SELECTION_SECONDS = 120;

/**
 * The lobby round in which the first match is played. The starting XI locks
 * from this round on, and substitutions open from it (`docs/game-design.md` section 4).
 */
export const FIRST_MATCH_ROUND = 1;
