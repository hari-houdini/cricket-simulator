import {
  MAX_INNINGS_BALLS,
  MAX_WICKETS,
  MIN_EARLY_INNINGS_BALLS,
} from "../const/match.const";

/** What decides how long an innings lasts. */
export type InningsEnd = {
  /** The runs the side scored. */
  readonly runs: number;
  /** The wickets the side lost. */
  readonly wickets: number;
  /** True when the side batted second and won, so it stopped the moment it passed the target. */
  readonly chasedDown: boolean;
};

/**
 * How many legal deliveries an innings lasted, for the mock API. A side that was bowled out, or
 * that chased the target down, finishes early; every other innings runs the full twenty overs.
 * The count comes from the innings itself, with no random draw, so the match's other draws and
 * its seed are untouched.
 *
 * @param end - The runs, the wickets, and whether the side chased the target down.
 * @returns A whole number of legal deliveries, 120 for a full innings.
 */
export function inningsBalls(end: InningsEnd): number {
  if (end.wickets < MAX_WICKETS && !end.chasedDown) {
    return MAX_INNINGS_BALLS;
  }
  const spread = MAX_INNINGS_BALLS - MIN_EARLY_INNINGS_BALLS;
  return MIN_EARLY_INNINGS_BALLS + ((end.runs * 7 + end.wickets * 13) % spread);
}

/**
 * Legal deliveries as overs the way a scoreboard prints them: 20.0, 19.4.
 *
 * @param legalBalls - The legal deliveries bowled.
 * @returns The whole overs, a dot, and the balls of the last over.
 */
export function oversLabel(legalBalls: number): string {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}
