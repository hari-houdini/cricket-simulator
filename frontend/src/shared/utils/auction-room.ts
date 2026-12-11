import { SQUAD_SIZE } from "../const/auction.const";
import { BASE_PRICE_LAKHS_BY_CATEGORY } from "../const/player.const";
import type { Auction } from "../types/auction.types";
import type { Owner } from "../types/lobby.types";
import type { Player } from "../types/player.types";

/**
 * The lowest base price in lakhs. An owner with less than this left can never
 * bid again, however many squad places are open.
 */
export const LOWEST_BASE_LAKHS = Math.min(
  ...Object.values(BASE_PRICE_LAKHS_BY_CATEGORY),
);

/**
 * Where an owner stands in the auction right now.
 *
 * - `leading`: holds the high bid on the open lot.
 * - `bidding`: can bid on the open lot.
 * - `priced-out`: the next bid is more than their purse, but later lots may fit.
 * - `squad-full`: holds 15 players, so they are out of the auction.
 * - `purse-spent`: has less than the lowest base price, so they are out.
 * - `done`: the auction is over.
 */
export type OwnerStatus =
  | "leading"
  | "bidding"
  | "priced-out"
  | "squad-full"
  | "purse-spent"
  | "done";

/** An owner's purse and squad in the auction, as the API returns it. */
export type AuctionPurse = Auction["purses"][number];

/**
 * Works out where an owner stands. The checks run from the most final to the
 * least, so an owner who is out never reads as "priced out".
 *
 * @param auction - The auction as it is now.
 * @param purse - The owner's purse and squad.
 * @returns The owner's status.
 */
export function ownerStatus(
  auction: Auction,
  purse: AuctionPurse,
): OwnerStatus {
  if (auction.status === "complete") {
    return "done";
  }
  if (purse.squad.length >= SQUAD_SIZE) {
    return "squad-full";
  }
  if (purse.purseLakhs < LOWEST_BASE_LAKHS) {
    return "purse-spent";
  }
  const lot = auction.lot;
  if (lot?.highBid?.guestId === purse.guestId) {
    return "leading";
  }
  if (lot && purse.purseLakhs < lot.minimumBidLakhs) {
    return "priced-out";
  }
  return "bidding";
}

/**
 * Whether a status means the owner cannot take any more part in the auction.
 *
 * @param status - The owner's status.
 * @returns `true` when the owner is out.
 */
export function isOut(status: OwnerStatus): boolean {
  return status === "squad-full" || status === "purse-spent";
}

/**
 * The status in words, for the owner's row. It never relies on colour.
 *
 * @param status - The owner's status.
 * @param squadSize - How many players the owner holds.
 * @returns A short phrase.
 */
export function describeOwnerStatus(
  status: OwnerStatus,
  squadSize: number,
): string {
  switch (status) {
    case "leading":
      return "Leading";
    case "bidding":
      return "Still bidding";
    case "priced-out":
      return "Priced out of this lot";
    case "squad-full":
      return "Out · squad full";
    case "purse-spent":
      return "Out · purse spent";
    case "done":
      return squadSize >= SQUAD_SIZE
        ? "Squad complete"
        : `Squad ${squadSize} of ${SQUAD_SIZE}`;
  }
}

/** A player in an owner's squad, with what they cost. */
export type SquadEntry = {
  readonly player: Player;
  /** The price paid in lakhs, or `null` when the sale is not in the record. */
  readonly amountLakhs: number | null;
};

/**
 * An owner's squad with the price paid for each player. The squad lists the
 * players and the sold record holds the prices, so the two are joined by player id.
 *
 * @param auction - The auction as it is now.
 * @param guestId - The owner.
 * @returns The owner's squad, in the order the API returns it.
 */
export function squadWithPrices(
  auction: Auction,
  guestId: string,
): readonly SquadEntry[] {
  const purse = auction.purses.find((item) => item.guestId === guestId);
  const paid = new Map(
    auction.sold
      .filter((sale) => sale.guestId === guestId)
      .map((sale) => [sale.player.id, sale.amountLakhs]),
  );
  return (purse?.squad ?? []).map((player) => ({
    player,
    amountLakhs: paid.get(player.id) ?? null,
  }));
}

/**
 * The franchise an owner holds, for showing a buyer's team next to a price.
 *
 * @param owners - The lobby's owners.
 * @param guestId - The owner to look up.
 * @returns The franchise id, or `null` when the owner has none or is not found.
 */
export function ownerFranchiseId(
  owners: readonly Owner[],
  guestId: string,
): string | null {
  return owners.find((owner) => owner.guestId === guestId)?.franchiseId ?? null;
}

/**
 * The players not yet on a lot: everyone in the pool except those sold, unsold
 * or open now. The API gives only a count, and the set follows from the pool, so
 * the list agrees with the count. Highest base price first, then by name.
 *
 * @param pool - The players the auction draws from.
 * @param auction - The auction as it is now.
 * @returns The players still to come.
 */
export function remainingPlayers(
  pool: readonly Player[],
  auction: Auction,
): readonly Player[] {
  const gone = new Set<string>([
    ...auction.sold.map((sale) => sale.player.id),
    ...auction.unsold.map((player) => player.id),
  ]);
  if (auction.lot) {
    gone.add(auction.lot.player.id);
  }
  return pool
    .filter((player) => !gone.has(player.id))
    .sort((a, b) => b.basePrice - a.basePrice || a.name.localeCompare(b.name));
}
