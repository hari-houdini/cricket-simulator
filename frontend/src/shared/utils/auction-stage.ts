import { BID_TIMER_MS, BID_TIMER_SECONDS } from "../const/auction.const";
import type { Auction, Lot } from "../types/auction.types";
import type { Player } from "../types/player.types";
import { isOut, ownerStatus } from "./auction-room";
import { bidBlockReason, timeLeftMs } from "./auction-rules";
import { type SquadLock, squadLock } from "./squad-composition";

/**
 * What the bid area shows the viewer. One of these always applies while a lot is open, so the
 * screen never leaves an owner guessing why the button is missing or off.
 *
 * - `ready`: the viewer can bid the next step.
 * - `leading`: the viewer holds the high bid, so they wait for the hammer or a rival.
 * - `locked`: the squad rules bar this player for the viewer.
 * - `cant-afford`: the next step is more than the viewer's purse, though later lots may fit.
 * - `squad-full`: the viewer holds a full squad and is out of the auction.
 * - `purse-spent`: the viewer cannot afford any base price and is out of the auction.
 * - `spectator`: the viewer owns no franchise in this lobby.
 * - `closed`: the timer has run out and the hammer is about to fall.
 */
export type BidPanelKind =
  | "ready"
  | "leading"
  | "locked"
  | "cant-afford"
  | "squad-full"
  | "purse-spent"
  | "spectator"
  | "closed";

/** The bid area's state for the viewer, with what the screen needs to explain it. */
export type BidPanel = {
  /** Which view to show. */
  readonly kind: BidPanelKind;
  /** The squad rule behind a `locked` view, otherwise `null`. */
  readonly lock: SquadLock | null;
  /** The viewer's purse in lakhs, or `null` for a spectator. */
  readonly purseLakhs: number | null;
  /** How far the next step is over the purse, in lakhs, for `cant-afford`; otherwise zero. */
  readonly shortfallLakhs: number;
};

/**
 * Works out what the bid area shows. Being out of the auction wins over every other reason,
 * because it is final, and a rule lock wins over price, because no amount helps.
 *
 * @param auction - The auction as it is now.
 * @param guestId - The viewer.
 * @param now - The current time in epoch milliseconds.
 * @returns The view, or `null` when no lot is open.
 */
export function bidPanel(
  auction: Auction,
  guestId: string,
  now: number,
): BidPanel | null {
  const lot = auction.lot;
  if (lot === null) {
    return null;
  }
  const purse = auction.purses.find((item) => item.guestId === guestId);
  if (purse === undefined) {
    return {
      kind: "spectator",
      lock: null,
      purseLakhs: null,
      shortfallLakhs: 0,
    };
  }
  const base = { lock: null, purseLakhs: purse.purseLakhs, shortfallLakhs: 0 };
  const status = ownerStatus(auction, purse);
  if (isOut(status)) {
    return {
      ...base,
      kind: status === "squad-full" ? "squad-full" : "purse-spent",
    };
  }
  switch (bidBlockReason(auction, guestId, lot.minimumBidLakhs, now)) {
    case "squad-rule":
      return {
        ...base,
        kind: "locked",
        lock: squadLock(purse.squad, lot.player),
      };
    case "already-high-bidder":
      return { ...base, kind: "leading" };
    case "over-purse":
      return {
        ...base,
        kind: "cant-afford",
        shortfallLakhs: lot.minimumBidLakhs - purse.purseLakhs,
      };
    case null:
      return { ...base, kind: "ready" };
    default:
      return { ...base, kind: "closed" };
  }
}

/** The lot's clock, in the forms the screen draws. */
export type LotClock = {
  /** Whole seconds left, rounded up, so the last second reads 1 and never 0 while time remains. */
  readonly seconds: number;
  /** The share of the timer left, from 0 to 1. */
  readonly fill: number;
  /** True in the last two seconds, when the timer says "Closing" in words. */
  readonly urgent: boolean;
};

/** The seconds left at which the clock turns urgent. */
export const URGENT_SECONDS = 2;

/**
 * Reads the lot's clock.
 *
 * @param endsAt - When the hammer falls, in epoch milliseconds.
 * @param now - The current time in epoch milliseconds.
 * @returns The seconds left, the share of the timer left and whether it is urgent.
 */
export function lotClock(endsAt: number, now: number): LotClock {
  const left = timeLeftMs(endsAt, now);
  // A bid resets the clock to its full length, so more than that is clock skew, not time.
  const seconds = Math.min(BID_TIMER_SECONDS, Math.ceil(left / 1000));
  return {
    seconds,
    fill: Math.min(1, left / BID_TIMER_MS),
    urgent: seconds <= URGENT_SECONDS,
  };
}

/** How the players divide between sold, unsold, on the block and still to come. */
export type AuctionTally = {
  readonly sold: number;
  readonly unsold: number;
  /** Players not yet on a lot. */
  readonly left: number;
  /** One while a lot is open, otherwise zero. */
  readonly onBlock: number;
  /** Everyone the auction began with. */
  readonly total: number;
};

/**
 * Counts the players by where they stand, for the status tiles and the progress bar.
 *
 * @param auction - The auction as it is now.
 * @returns The tally.
 */
export function auctionTally(auction: Auction): AuctionTally {
  const sold = auction.sold.length;
  const unsold = auction.unsold.length;
  const onBlock = auction.lot === null ? 0 : 1;
  return {
    sold,
    unsold,
    left: auction.remaining,
    onBlock,
    total: sold + unsold + auction.remaining + onBlock,
  };
}

/** Everything a variation needs to draw the open lot for the viewer. */
export type LotView = {
  /** The lot. */
  readonly lot: Lot;
  /** What the bid area shows the viewer. */
  readonly panel: BidPanel;
  /** The lot's clock. */
  readonly clock: LotClock;
  /** The viewer's squad, which a squad rule lock counts against. Empty for a spectator. */
  readonly squad: readonly Player[];
};

/**
 * Gathers the open lot, the viewer's view of it and its clock in one read.
 *
 * @param auction - The auction as it is now.
 * @param guestId - The viewer.
 * @param now - The current time in epoch milliseconds.
 * @returns The lot view, or `null` when the auction has no open lot.
 */
export function lotView(
  auction: Auction,
  guestId: string,
  now: number,
): LotView | null {
  const lot = auction.lot;
  const panel = bidPanel(auction, guestId, now);
  if (lot === null || panel === null) {
    return null;
  }
  return {
    lot,
    panel,
    clock: lotClock(lot.endsAt, now),
    squad:
      auction.purses.find((purse) => purse.guestId === guestId)?.squad ?? [],
  };
}
