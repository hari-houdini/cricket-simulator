import { describe, expect, it } from "vitest";

import { teamStyle } from "./team-style";

describe("teamStyle", () => {
  it("hands over a franchise's hex and triplet", () => {
    expect(teamStyle("csk")).toEqual({
      "--team": "#f9cd05",
      "--team-rgb": "249,205,5",
    });
  });

  it("falls back to the neutral grey for no franchise", () => {
    expect(
      teamStyle(null)["--team" as keyof ReturnType<typeof teamStyle>],
    ).toBe("#4a515d");
  });
});
