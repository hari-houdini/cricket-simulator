/**
 * A clock the debug tools can move forward. The mock game API reads it in place
 * of `Date.now`, so jumping the season ahead is one call, with no waiting for
 * a lot timer or a match interval. It starts level with real time and only ever
 * moves ahead, until {@link resetDebugClock}.
 */
let offsetMs = 0;

/**
 * Reads the debug clock.
 *
 * @returns The current time in epoch milliseconds, plus any time skipped.
 */
export function debugNow(): number {
  return Date.now() + offsetMs;
}

/**
 * Skips the debug clock ahead.
 *
 * @param ms - How many milliseconds to skip. Must not be negative.
 */
export function advanceDebugClock(ms: number): void {
  offsetMs += Math.max(0, ms);
}

/** Puts the debug clock back in step with real time. */
export function resetDebugClock(): void {
  offsetMs = 0;
}
