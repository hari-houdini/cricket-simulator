import { afterEach, describe, expect, it } from "vitest";

import { advanceDebugClock, debugNow, resetDebugClock } from "./debug-clock";

describe("debug clock", () => {
  afterEach(() => resetDebugClock());

  it("starts level with real time", () => {
    expect(Math.abs(debugNow() - Date.now())).toBeLessThan(50);
  });

  it("moves ahead when advanced, and back when reset", () => {
    advanceDebugClock(60_000);
    expect(debugNow() - Date.now()).toBeGreaterThanOrEqual(59_950);
    resetDebugClock();
    expect(Math.abs(debugNow() - Date.now())).toBeLessThan(50);
  });

  it("never moves backwards", () => {
    advanceDebugClock(-5_000);
    expect(debugNow() - Date.now()).toBeLessThan(50);
  });
});
