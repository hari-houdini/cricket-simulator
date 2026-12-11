import { describe, expect, it } from "vitest";

import { SQUAD_SIZE } from "../const/auction.const";
import type { Auction } from "../types/auction.types";
import type { Player } from "../types/player.types";
import {
  describeOwnerStatus,
  isOut,
  LOWEST_BASE_LAKHS,
  ownerFranchiseId,
  ownerStatus,
  remainingPlayers,
  squadWithPrices,
} from "./auction-room";

/**
 * Builds a valid player.
 *
 * @param id - The player id.
 * @param base - The base price, which sets the category.
 * @returns A player.
 */
function player(id: string, base: 200 | 100 | 30 = 100): Player {
  return {
    id,
    name: id.toUpperCase(),
    franchiseId: "csk",
    role: "batter",
    category: base === 200 ? "marquee" : base === 100 ? "capped" : "uncapped",
    retired: false,
    overseas: false,
    batting: 70,
    bowling: 20,
    fielding: 60,
    basePrice: base,
  };
}

const squadOf = (count: number) =>
  Array.from({ length: count }, (_, i) => player(`p${i}`));

/**
 * Builds an auction with the owners given.
 *
 * @param over - What to change from a running auction with one open lot.
 * @returns An auction.
 */
function auction(over: Partial<Auction> = {}): Auction {
  return {
    lobbyCode: "ABC123",
    status: "running",
    lot: {
      player: player("open"),
      highBid: null,
      minimumBidLakhs: 100,
      endsAt: 5000,
    },
    remaining: 3,
    sold: [],
    unsold: [],
    log: [],
    purses: [
      { guestId: "a", displayName: "Asha", purseLakhs: 5000, squad: [] },
    ],
    ...over,
  };
}

const purseOf = (a: Auction, id = "a") => {
  const purse = a.purses.find((item) => item.guestId === id);
  if (!purse) {
    throw new Error("missing purse");
  }
  return purse;
};

describe("ownerStatus", () => {
  it("is done once the auction is complete", () => {
    const a = auction({ status: "complete", lot: null });
    expect(ownerStatus(a, purseOf(a))).toBe("done");
  });

  it("is squad-full at 15 players, before anything else", () => {
    const a = auction({
      purses: [
        {
          guestId: "a",
          displayName: "A",
          purseLakhs: 5,
          squad: squadOf(SQUAD_SIZE),
        },
      ],
    });
    expect(ownerStatus(a, purseOf(a))).toBe("squad-full");
  });

  it("is purse-spent below the lowest base price", () => {
    const a = auction({
      purses: [
        {
          guestId: "a",
          displayName: "A",
          purseLakhs: LOWEST_BASE_LAKHS - 1,
          squad: [],
        },
      ],
    });
    expect(ownerStatus(a, purseOf(a))).toBe("purse-spent");
  });

  it("is leading when holding the high bid", () => {
    const base = auction();
    const lot = base.lot;
    if (!lot) throw new Error("no lot");
    const a = auction({
      lot: {
        ...lot,
        highBid: { guestId: "a", displayName: "A", amountLakhs: 100 },
      },
    });
    expect(ownerStatus(a, purseOf(a))).toBe("leading");
  });

  it("is priced-out when the next bid is over the purse", () => {
    const base = auction();
    const lot = base.lot;
    if (!lot) throw new Error("no lot");
    const a = auction({ lot: { ...lot, minimumBidLakhs: 6000 } });
    expect(ownerStatus(a, purseOf(a))).toBe("priced-out");
  });

  it("is bidding otherwise, and with no open lot", () => {
    const a = auction();
    expect(ownerStatus(a, purseOf(a))).toBe("bidding");
    const noLot = auction({ lot: null });
    expect(ownerStatus(noLot, purseOf(noLot))).toBe("bidding");
  });
});

describe("isOut and describeOwnerStatus", () => {
  it("is out only for squad-full and purse-spent", () => {
    expect(isOut("squad-full")).toBe(true);
    expect(isOut("purse-spent")).toBe(true);
    expect(isOut("leading")).toBe(false);
    expect(isOut("done")).toBe(false);
  });

  it("describes every status in words", () => {
    expect(describeOwnerStatus("leading", 3)).toBe("Leading");
    expect(describeOwnerStatus("bidding", 3)).toBe("Still bidding");
    expect(describeOwnerStatus("priced-out", 3)).toBe("Priced out of this lot");
    expect(describeOwnerStatus("squad-full", 15)).toBe("Out · squad full");
    expect(describeOwnerStatus("purse-spent", 9)).toBe("Out · purse spent");
    expect(describeOwnerStatus("done", SQUAD_SIZE)).toBe("Squad complete");
    expect(describeOwnerStatus("done", 13)).toBe("Squad 13 of 15");
  });
});

describe("squadWithPrices", () => {
  it("joins each squad player to the price paid", () => {
    const bought = player("bought", 200);
    const a = auction({
      sold: [
        { player: bought, guestId: "a", displayName: "A", amountLakhs: 450 },
        {
          player: player("other"),
          guestId: "b",
          displayName: "B",
          amountLakhs: 90,
        },
      ],
      purses: [
        { guestId: "a", displayName: "A", purseLakhs: 100, squad: [bought] },
      ],
    });
    expect(squadWithPrices(a, "a")).toEqual([
      { player: bought, amountLakhs: 450 },
    ]);
  });

  it("gives a null price when the sale is not in the record", () => {
    const lone = player("lone");
    const a = auction({
      purses: [
        { guestId: "a", displayName: "A", purseLakhs: 100, squad: [lone] },
      ],
    });
    expect(squadWithPrices(a, "a")).toEqual([
      { player: lone, amountLakhs: null },
    ]);
  });

  it("is empty for an owner who is not in the auction", () => {
    expect(squadWithPrices(auction(), "nobody")).toEqual([]);
  });
});

describe("ownerFranchiseId", () => {
  const owners = [
    { guestId: "a", displayName: "A", franchiseId: "csk" },
    { guestId: "b", displayName: "B", franchiseId: null },
  ];

  it("finds the franchise, or null", () => {
    expect(ownerFranchiseId(owners, "a")).toBe("csk");
    expect(ownerFranchiseId(owners, "b")).toBeNull();
    expect(ownerFranchiseId(owners, "zzz")).toBeNull();
  });
});

describe("remainingPlayers", () => {
  it("leaves out sold, unsold and the open lot, highest base price first", () => {
    const pool = [
      player("zed", 30),
      player("sold"),
      player("unsold"),
      player("open"),
      player("big", 200),
      player("ann", 30),
    ];
    const a = auction({
      sold: [
        {
          player: player("sold"),
          guestId: "a",
          displayName: "A",
          amountLakhs: 100,
        },
      ],
      unsold: [player("unsold")],
    });
    expect(remainingPlayers(pool, a).map((p) => p.id)).toEqual([
      "big",
      "ann",
      "zed",
    ]);
  });

  it("keeps the open lot's player out even with nothing else gone, and copes with no lot", () => {
    const pool = [player("open"), player("x")];
    expect(remainingPlayers(pool, auction()).map((p) => p.id)).toEqual(["x"]);
    expect(
      remainingPlayers(pool, auction({ lot: null })).map((p) => p.id),
    ).toEqual(["open", "x"]);
  });
});
