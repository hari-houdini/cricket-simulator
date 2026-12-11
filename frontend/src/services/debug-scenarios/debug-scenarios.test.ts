import { describe, expect, it } from "vitest";

import { createMockGameApi } from "../game-api/mock-game-api";
import { DEBUG_SCENARIOS, runDebugScenario } from "./debug-scenarios";

/**
 * Runs a scenario against a fresh mock API with a fake clock, and reads the
 * lobby it built.
 *
 * @param id - The scenario id.
 * @returns The lobby and the viewer's guest ID.
 */
async function build(id: string) {
  let clock = 1_000_000;
  const api = createMockGameApi({ seed: "debug", now: () => clock });
  const guestId = "me";
  const path = await runDebugScenario(id, {
    api,
    guestId,
    advance: (ms) => {
      clock += ms;
    },
  });
  const code = path.replace("/lobby/", "");
  return { lobby: await api.getLobby(code), guestId, path };
}

describe("debug scenarios", () => {
  it("lists a title and a description for each scenario", () => {
    expect(DEBUG_SCENARIOS.length).toBeGreaterThan(0);
    for (const scenario of DEBUG_SCENARIOS) {
      expect(scenario.title).not.toBe("");
      expect(scenario.description).not.toBe("");
    }
  });

  it("team picker: the viewer joined, with no franchise, and two others locked", async () => {
    const { lobby, guestId, path } = await build("team-picker");
    expect(path).toMatch(/^\/lobby\/[A-Z0-9]{6}$/);
    expect(lobby.auctionStatus).toBe("waiting");
    expect(lobby.owners[0]?.displayName).toBe("Asha");
    expect(
      lobby.owners.find((o) => o.guestId === guestId)?.franchiseId,
    ).toBeNull();
    expect(lobby.owners.filter((o) => o.franchiseId !== null)).toHaveLength(2);
  });

  it("waiting room: the viewer is the admin and has not picked", async () => {
    const { lobby, guestId } = await build("waiting-admin");
    expect(lobby.owners[0]?.guestId).toBe(guestId);
    expect(lobby.owners).toHaveLength(4);
    expect(
      lobby.owners.find((o) => o.guestId === guestId)?.franchiseId,
    ).toBeNull();
  });

  it("ready to start: every owner holds a franchise", async () => {
    const { lobby } = await build("ready-to-start");
    expect(lobby.auctionStatus).toBe("waiting");
    expect(lobby.owners.every((o) => o.franchiseId !== null)).toBe(true);
  });

  it("auction: the auction is running", async () => {
    const { lobby } = await build("auction");
    expect(lobby.auctionStatus).toBe("running");
  });

  it("xi picker: the auction is over at round 0", async () => {
    const { lobby } = await build("xi-picker");
    expect(lobby.auctionStatus).toBe("complete");
    expect(lobby.round).toBe(0);
  });

  it("league: matches have been played", async () => {
    const { lobby } = await build("league");
    expect(lobby.phase).toBe("league");
    expect(lobby.round).toBeGreaterThan(0);
  });

  it("playoffs: the league is over", async () => {
    const { lobby } = await build("playoffs");
    expect(lobby.phase).toBe("playoffs");
  });

  it("season complete: the season is over", async () => {
    const { lobby } = await build("season-complete");
    expect(lobby.phase).toBe("complete");
  });

  it("rejects an unknown scenario", async () => {
    await expect(build("nope")).rejects.toThrow(
      'No debug scenario named "nope"',
    );
  });
});
