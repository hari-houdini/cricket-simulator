import { describe, expect, it } from "vitest";

import type { Lobby } from "../types/lobby.types";
import { describeActivity, lobbyActivity } from "./lobby-activity";

const base: Lobby = {
  id: "l1",
  code: "QX7R2K",
  name: "Sunday Super Kings",
  phase: "league",
  auctionStatus: "complete",
  round: 3,
  owners: [],
  xiDeadlineMs: null,
  xiLocked: [],
  seedVersion: "v1",
  simPaused: false,
  substituting: [],
  skipVoters: [],
  skipThreshold: 3,
  substitutions: [],
  skippedAfterMatches: null,
};
const nameOf = (guestId: string) => (guestId === "r" ? "Ravi" : "Asha");

describe("lobbyActivity", () => {
  it("is empty when nothing changed", () => {
    expect(lobbyActivity(base, base)).toEqual([]);
  });

  it("reports a new vote with the count", () => {
    const next = { ...base, skipVoters: ["r"] };
    expect(lobbyActivity(base, next)).toEqual([
      { kind: "vote", guestId: "r", votes: 1, needed: 3, players: 0 },
    ]);
  });

  it("does not report a vote that was already counted", () => {
    const before = { ...base, skipVoters: ["r"] };
    const next = { ...base, skipVoters: ["r", "a"] };
    expect(lobbyActivity(before, next)).toEqual([
      { kind: "vote", guestId: "a", votes: 2, needed: 3, players: 0 },
    ]);
  });

  it("reports a substitution opening", () => {
    const next = { ...base, simPaused: true, substituting: ["r"] };
    expect(lobbyActivity(base, next)).toEqual([
      { kind: "sub-open", guestId: "r" },
    ]);
  });

  it("does not report a substitution that was already open", () => {
    const open = { ...base, substituting: ["r"] };
    expect(lobbyActivity(open, open)).toEqual([]);
  });

  it("reports a cancelled substitution", () => {
    const open = { ...base, substituting: ["r"] };
    expect(lobbyActivity(open, base)).toEqual([
      { kind: "sub-cancel", guestId: "r" },
    ]);
  });

  it("reports a made substitution, not a cancel", () => {
    const open = { ...base, substituting: ["r"] };
    const next = {
      ...base,
      substitutions: [
        { guestId: "r", outPlayerId: "p1", inPlayerId: "p2", matchesPlayed: 4 },
      ],
    };
    expect(lobbyActivity(open, next)).toEqual([
      { kind: "sub-made", guestId: "r" },
    ]);
  });

  it("reports a skip once", () => {
    const next = { ...base, skippedAfterMatches: 12 };
    expect(lobbyActivity(base, next)).toEqual([
      { kind: "skip", matchesPlayed: 12 },
    ]);
    expect(lobbyActivity(next, next)).toEqual([]);
  });
});

describe("describeActivity", () => {
  it("says how many more votes a skip needs", () => {
    const line = describeActivity(
      { kind: "vote", guestId: "r", votes: 1, needed: 3, players: 4 },
      "a",
      nameOf,
    );
    expect(line.text).toBe("Ravi voted to skip the league");
    expect(line.detail).toBe("1 of 4 players voted, 2 more needed.");
    expect(line.guestId).toBe("r");
  });

  it("says You for the viewer, and drops the count to go once enough voted", () => {
    const line = describeActivity(
      { kind: "vote", guestId: "a", votes: 3, needed: 3, players: 4 },
      "a",
      nameOf,
    );
    expect(line.text).toBe("You voted to skip the league");
    expect(line.detail).toBe("3 of 4 players voted.");
  });

  it("describes the skip", () => {
    expect(
      describeActivity({ kind: "skip", matchesPlayed: 9 }, "a", nameOf),
    ).toEqual({
      guestId: null,
      text: "Skip passed",
      detail: "The rest of the league is being played.",
    });
  });

  it("describes a substitution from open to made, for the viewer and for others", () => {
    const text = (kind: "sub-open" | "sub-cancel" | "sub-made", who: string) =>
      describeActivity({ kind, guestId: who }, "a", nameOf).text;
    expect(text("sub-open", "r")).toBe("Ravi is making a substitution");
    expect(text("sub-open", "a")).toBe(
      "You paused play to make a substitution",
    );
    expect(text("sub-cancel", "r")).toBe("Ravi cancelled their substitution");
    expect(text("sub-cancel", "a")).toBe("You cancelled your substitution");
    expect(text("sub-made", "r")).toBe("Ravi locked a new XI");
    expect(text("sub-made", "a")).toBe("You locked a new XI");
  });
});
