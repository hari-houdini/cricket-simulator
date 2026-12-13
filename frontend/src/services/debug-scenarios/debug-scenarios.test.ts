import { describe, expect, it } from "vitest";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import { BASE_PRICE_LAKHS_BY_CATEGORY } from "../../shared/const/player.const";
import { squadLock } from "../../shared/utils/squad-composition";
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
  return { api, code, lobby: await api.getLobby(code), guestId, path };
}

/**
 * Runs an auction scenario and reads its auction as well.
 *
 * @param id - The scenario id.
 * @returns The lobby, the auction and the viewer's guest ID.
 */
async function buildWithAuction(id: string) {
  const game = await build(id);
  return { ...game, auction: await game.api.getAuction(game.code) };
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

  it("auction substates: a rival leads, then you lead", async () => {
    const rival = await buildWithAuction("auction-rival-leads");
    expect(rival.auction.lot?.highBid).not.toBeNull();
    expect(rival.auction.lot?.highBid?.guestId).not.toBe(rival.guestId);
    const mine = await buildWithAuction("auction-you-lead");
    expect(mine.auction.lot?.highBid?.guestId).toBe(mine.guestId);
  });

  it("auction mid-way: sold, unsold and a filled bid log, with a rival leading", async () => {
    const { auction, guestId } = await buildWithAuction("auction-mid");
    expect(auction.status).toBe("running");
    expect(auction.sold.length).toBeGreaterThanOrEqual(2);
    expect(auction.unsold.length).toBeGreaterThanOrEqual(3);
    expect(auction.log.length).toBeGreaterThanOrEqual(4);
    expect(auction.lot?.highBid?.guestId).not.toBe(guestId);
  });

  it("auction cant-afford: the next bid is over your purse", async () => {
    const { auction, guestId } = await buildWithAuction("auction-cant-afford");
    const purse = auction.purses.find((p) => p.guestId === guestId);
    expect(auction.status).toBe("running");
    expect(auction.lot?.highBid?.guestId).not.toBe(guestId);
    expect(auction.lot?.minimumBidLakhs).toBeGreaterThan(
      purse?.purseLakhs ?? 0,
    );
    expect(purse?.squad.length).toBeLessThan(SQUAD_SIZE);
  });

  it("auction squad full: you hold 15 players and the auction goes on", async () => {
    const { auction, guestId } = await buildWithAuction("auction-squad-full");
    expect(auction.status).toBe("running");
    expect(
      auction.purses.find((p) => p.guestId === guestId)?.squad,
    ).toHaveLength(SQUAD_SIZE);
  });

  it("auction purse empty: less than the lowest base price, with places open", async () => {
    const { auction, guestId } = await buildWithAuction("auction-purse-empty");
    const purse = auction.purses.find((p) => p.guestId === guestId);
    expect(auction.status).toBe("running");
    expect(purse?.purseLakhs).toBeLessThan(
      BASE_PRICE_LAKHS_BY_CATEGORY.uncapped,
    );
    expect(purse?.squad.length).toBeLessThan(SQUAD_SIZE);
  });

  it("auction closing: a rival leads and the timer is nearly out", async () => {
    const { auction, guestId } = await buildWithAuction("auction-closing");
    expect(auction.lot?.highBid?.guestId).not.toBe(guestId);
    expect(auction.lot).not.toBeNull();
  });

  it("auction rule locked: the open lot is one the squad rules lock", async () => {
    const { auction, guestId } = await buildWithAuction("auction-rule-locked");
    const squad =
      auction.purses.find((p) => p.guestId === guestId)?.squad ?? [];
    expect(auction.lot && squadLock(squad, auction.lot.player)).not.toBeNull();
  });

  it("auction late: twenty lots settled, with long records", async () => {
    const { auction } = await buildWithAuction("auction-late");
    expect(auction.status).toBe("running");
    expect(auction.sold.length + auction.unsold.length).toBeGreaterThanOrEqual(
      20,
    );
    expect(auction.log.length).toBeGreaterThan(20);
    expect(auction.unsold.length).toBeGreaterThan(0);
  });

  it("auction endgame: all but two squads are full and a lot is open", async () => {
    const { auction } = await buildWithAuction("auction-endgame");
    const full = auction.purses.filter(
      (purse) => purse.squad.length >= SQUAD_SIZE,
    );
    expect(auction.lot).not.toBeNull();
    expect(full.length).toBeGreaterThanOrEqual(auction.purses.length - 2);
  });

  it("auction rival out: one rival holds a full squad", async () => {
    const { auction, guestId } = await buildWithAuction("auction-rival-out");
    const full = auction.purses.filter(
      (purse) => purse.squad.length >= SQUAD_SIZE,
    );
    expect(full).toHaveLength(1);
    expect(full[0]?.guestId).not.toBe(guestId);
  });

  it("auction complete: every lot settled, with no starting XI named", async () => {
    const { auction, lobby } = await buildWithAuction("auction-complete");
    expect(auction.status).toBe("complete");
    expect(lobby.auctionStatus).toBe("complete");
  });

  it("auction ended: the lobby waits for the admin, who is the viewer", async () => {
    const { lobby, guestId } = await build("auction-complete");
    expect(lobby.phase).toBe("auction-ended");
    expect(lobby.owners[0]?.guestId).toBe(guestId);
  });

  it("auction ended, waiting: the viewer is not the admin", async () => {
    const { lobby, guestId } = await build("auction-complete-waiting");
    expect(lobby.phase).toBe("auction-ended");
    expect(lobby.owners[0]?.guestId).not.toBe(guestId);
  });

  it("xis locked: every XI is locked and the viewer is the admin", async () => {
    const { lobby, guestId } = await build("xis-locked");
    expect(lobby.phase).toBe("xis-locked");
    expect(lobby.xiLocked).toHaveLength(lobby.owners.length);
    expect(lobby.owners[0]?.guestId).toBe(guestId);
  });

  it("xis locked, waiting: the viewer is not the admin", async () => {
    const { lobby, guestId } = await build("xis-locked-waiting");
    expect(lobby.phase).toBe("xis-locked");
    expect(lobby.owners[0]?.guestId).not.toBe(guestId);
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
