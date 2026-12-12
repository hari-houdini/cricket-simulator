import { describe, expect, it } from "vitest";

import { TEAMS } from "../const/teams.const";
import { teamAccent } from "./team-accent";

describe("teamAccent", () => {
  it("gives every franchise in the seed its own accent", () => {
    const hexes = TEAMS.map((team) => teamAccent(team.id).hex);
    expect(new Set(hexes).size).toBe(TEAMS.length);
  });

  it("gives the same hex and rgb triplet for a franchise", () => {
    const { hex, rgb } = teamAccent("csk");
    expect(hex).toBe("#f9cd05");
    expect(rgb).toBe("249,205,5");
  });

  it("falls back to a neutral grey for an unknown id", () => {
    expect(teamAccent("nope").hex).toBe("#4a515d");
  });

  it("falls back to a neutral grey for no franchise", () => {
    expect(teamAccent(null).hex).toBe("#4a515d");
  });
});
