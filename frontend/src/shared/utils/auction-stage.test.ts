import { describe, expect, it } from "vitest";

import {
  lockedAuction,
  ROOM_NOW,
  roomAuction,
} from "../../components/AuctionRoom/AuctionRoom.mock";
import type { Auction } from "../types/auction.types";
import {
  auctionTally,
  bidPanel,
  lotClock,
  lotView,
  URGENT_SECONDS,
} from "./auction-stage";

/**
 * Rebuilds an auction with one owner's purse changed.
 *
 * @param auction - The auction to copy.
 * @param guestId - The owner to change.
 * @param patch - The purse fields to change.
 * @returns The new auction.
 */
function withPurse(
  auction: Auction,
  guestId: string,
  patch: Partial<Auction["purses"][number]>,
): Auction {
  return {
    ...auction,
    purses: auction.purses.map((purse) =>
      purse.guestId === guestId ? { ...purse, ...patch } : purse,
    ),
  };
}

describe("bidPanel", () => {
  it("has nothing to show when no lot is open", () => {
    expect(bidPanel(roomAuction({ lot: null }), "ravi", ROOM_NOW)).toBeNull();
  });

  it("marks a guest with no franchise as a spectator", () => {
    expect(bidPanel(roomAuction(), "stranger", ROOM_NOW)).toMatchObject({
      kind: "spectator",
      purseLakhs: null,
    });
  });

  it("lets an owner who can afford the next step bid", () => {
    expect(bidPanel(roomAuction(), "ravi", ROOM_NOW)).toMatchObject({
      kind: "ready",
      purseLakhs: 9850,
    });
  });

  it("tells the high bidder to wait", () => {
    expect(bidPanel(roomAuction(), "meera", ROOM_NOW)?.kind).toBe("leading");
  });

  it("says how far the next step is over the purse", () => {
    const auction = withPurse(roomAuction(), "ravi", { purseLakhs: 300 });
    expect(bidPanel(auction, "ravi", ROOM_NOW)).toMatchObject({
      kind: "cant-afford",
      shortfallLakhs: 100,
    });
  });

  it("puts an owner with a spent purse out", () => {
    const auction = withPurse(roomAuction(), "ravi", { purseLakhs: 10 });
    expect(bidPanel(auction, "ravi", ROOM_NOW)?.kind).toBe("purse-spent");
  });

  it("puts an owner with a full squad out", () => {
    const full = roomAuction().purses[1]?.squad[0];
    const auction = withPurse(roomAuction(), "ravi", {
      squad: Array.from({ length: 15 }, (_, index) => ({
        ...(full as NonNullable<typeof full>),
        id: `p-${index}`,
      })),
    });
    expect(bidPanel(auction, "ravi", ROOM_NOW)?.kind).toBe("squad-full");
  });

  it("explains a squad rule lock", () => {
    const panel = bidPanel(lockedAuction(), "ravi", ROOM_NOW);
    expect(panel?.kind).toBe("locked");
    expect(panel?.lock).not.toBeNull();
  });

  it("says the lot is closed once the timer has run out", () => {
    const late = (roomAuction().lot?.endsAt ?? 0) + 1;
    expect(bidPanel(roomAuction(), "ravi", late)?.kind).toBe("closed");
  });
});

describe("lotClock", () => {
  it("rounds the seconds up and reads the share of the timer left", () => {
    expect(lotClock(ROOM_NOW + 2_500, ROOM_NOW)).toEqual({
      seconds: 3,
      fill: 0.5,
      urgent: false,
    });
  });

  it("turns urgent in the last seconds", () => {
    expect(lotClock(ROOM_NOW + URGENT_SECONDS * 1000, ROOM_NOW).urgent).toBe(
      true,
    );
  });

  it("never reads below zero or above full", () => {
    expect(lotClock(ROOM_NOW - 500, ROOM_NOW)).toMatchObject({
      seconds: 0,
      fill: 0,
    });
    expect(lotClock(ROOM_NOW + 60_000, ROOM_NOW)).toMatchObject({
      seconds: 5,
      fill: 1,
    });
  });
});

describe("auctionTally", () => {
  it("counts the lot on the block in the total", () => {
    expect(auctionTally(roomAuction())).toEqual({
      sold: 3,
      unsold: 1,
      left: 3,
      onBlock: 1,
      total: 8,
    });
  });

  it("counts no lot once the auction has closed", () => {
    expect(
      auctionTally(roomAuction({ lot: null, remaining: 0 })),
    ).toMatchObject({ onBlock: 0, total: 4 });
  });
});

describe("lotView", () => {
  it("is null when no lot is open", () => {
    expect(lotView(roomAuction({ lot: null }), "ravi", ROOM_NOW)).toBeNull();
  });

  it("gathers the lot, the viewer's panel, the clock and the squad", () => {
    const view = lotView(roomAuction(), "ravi", ROOM_NOW);
    expect(view?.panel.kind).toBe("ready");
    expect(view?.clock.seconds).toBe(3);
    expect(view?.squad).toHaveLength(1);
  });

  it("has an empty squad for a spectator", () => {
    expect(lotView(roomAuction(), "stranger", ROOM_NOW)?.squad).toEqual([]);
  });
});
