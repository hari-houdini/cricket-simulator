import { describe, expect, it } from "vitest";

import { inningsBalls, oversLabel } from "./innings-balls";

describe("inningsBalls", () => {
  it("runs the full twenty overs when the side is not bowled out and did not chase", () => {
    expect(inningsBalls({ runs: 170, wickets: 6, chasedDown: false })).toBe(
      120,
    );
  });

  it("finishes early when the side chased the target down", () => {
    const balls = inningsBalls({ runs: 171, wickets: 4, chasedDown: true });
    expect(balls).toBeGreaterThanOrEqual(60);
    expect(balls).toBeLessThan(120);
  });

  it("finishes early when the side is bowled out", () => {
    const balls = inningsBalls({ runs: 130, wickets: 10, chasedDown: false });
    expect(balls).toBeGreaterThanOrEqual(60);
    expect(balls).toBeLessThan(120);
  });

  it("gives the same count for the same innings", () => {
    const end = { runs: 143, wickets: 10, chasedDown: false } as const;
    expect(inningsBalls(end)).toBe(inningsBalls(end));
  });
});

describe("oversLabel", () => {
  it("prints a full innings as 20.0", () => {
    expect(oversLabel(120)).toBe("20.0");
  });

  it("prints a part over with its balls", () => {
    expect(oversLabel(106)).toBe("17.4");
  });
});
