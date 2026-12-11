import { BASE_PRICE_LAKHS_BY_CATEGORY } from "../../shared/const/player.const";
import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";

/** The time every story uses, in epoch milliseconds, so the timer is the same on every run. */
export const ROOM_NOW = 1_700_000_000_000;

/**
 * Builds a valid player.
 *
 * @param id - The player id.
 * @param name - The player's name.
 * @param role - The player's role.
 * @param category - The category, which sets the base price.
 * @returns A player.
 */
function player(
  id: string,
  name: string,
  role: Player["role"],
  category: Player["category"],
): Player {
  return {
    id,
    name,
    franchiseId: "csk",
    role,
    category,
    retired: false,
    overseas: false,
    batting: 70,
    bowling: 40,
    fielding: 60,
    basePrice: BASE_PRICE_LAKHS_BY_CATEGORY[category],
  };
}

export const bumrah = player(
  "jasprit-bumrah",
  "Jasprit Bumrah",
  "bowler",
  "marquee",
);
export const pant = player(
  "rishabh-pant",
  "Rishabh Pant",
  "wicket-keeper",
  "marquee",
);
export const pandya = player(
  "hardik-pandya",
  "Hardik Pandya",
  "all-rounder",
  "marquee",
);
export const axar = player("axar-patel", "Axar Patel", "all-rounder", "capped");
export const tilak = player("tilak-varma", "Tilak Varma", "batter", "capped");
export const jurel = player(
  "dhruv-jurel",
  "Dhruv Jurel",
  "wicket-keeper",
  "uncapped",
);
export const rana = player(
  "harshit-rana",
  "Harshit Rana",
  "bowler",
  "uncapped",
);
export const gill = player("shubman-gill", "Shubman Gill", "batter", "marquee");
export const kishan = player(
  "ishan-kishan",
  "Ishan Kishan",
  "wicket-keeper",
  "capped",
);

/** Four owners: Asha is the admin, Ravi is the viewer. */
export const roomOwners: readonly Owner[] = [
  { guestId: "asha", displayName: "Asha", franchiseId: "mi" },
  { guestId: "ravi", displayName: "Ravi", franchiseId: "rcb" },
  { guestId: "meera", displayName: "Meera", franchiseId: "csk" },
  { guestId: "dev", displayName: "Dev", franchiseId: "kkr" },
];

/** The players still to come in the stories, as the app derives them from the pool. */
export const roomUpcoming: readonly Player[] = [gill, kishan, tilak];

/**
 * Builds an auction partway through: Asha holds Bumrah (₹8cr), Meera holds Pant
 * (₹7cr) and Ravi holds Axar (₹1.5cr). Jurel went unsold. Pandya is on the block.
 *
 * @param over - What to change.
 * @returns An auction.
 */
export function roomAuction(over: Partial<Auction> = {}): Auction {
  return {
    lobbyCode: "ABC123",
    status: "running",
    lot: {
      player: pandya,
      highBid: { guestId: "meera", displayName: "Meera", amountLakhs: 350 },
      minimumBidLakhs: 400,
      endsAt: ROOM_NOW + 3_000,
    },
    remaining: 3,
    sold: [
      {
        player: bumrah,
        guestId: "asha",
        displayName: "Asha",
        amountLakhs: 800,
      },
      {
        player: pant,
        guestId: "meera",
        displayName: "Meera",
        amountLakhs: 700,
      },
      { player: axar, guestId: "ravi", displayName: "Ravi", amountLakhs: 150 },
    ],
    unsold: [jurel],
    log: [
      {
        sequence: 1,
        playerName: bumrah.name,
        guestId: "meera",
        displayName: "Meera",
        amountLakhs: 750,
        at: ROOM_NOW - 60_000,
      },
      {
        sequence: 2,
        playerName: bumrah.name,
        guestId: "asha",
        displayName: "Asha",
        amountLakhs: 800,
        at: ROOM_NOW - 58_000,
      },
      {
        sequence: 3,
        playerName: pant.name,
        guestId: "meera",
        displayName: "Meera",
        amountLakhs: 700,
        at: ROOM_NOW - 40_000,
      },
      {
        sequence: 4,
        playerName: axar.name,
        guestId: "ravi",
        displayName: "Ravi",
        amountLakhs: 150,
        at: ROOM_NOW - 20_000,
      },
      {
        sequence: 5,
        playerName: pandya.name,
        guestId: "meera",
        displayName: "Meera",
        amountLakhs: 350,
        at: ROOM_NOW - 2_000,
      },
    ],
    purses: [
      {
        guestId: "asha",
        displayName: "Asha",
        purseLakhs: 9200,
        squad: [bumrah],
      },
      { guestId: "ravi", displayName: "Ravi", purseLakhs: 9850, squad: [axar] },
      {
        guestId: "meera",
        displayName: "Meera",
        purseLakhs: 9300,
        squad: [pant],
      },
      { guestId: "dev", displayName: "Dev", purseLakhs: 10000, squad: [] },
    ],
    ...over,
  };
}

/**
 * Copies a player so a squad can hold several of one kind, each with its own id.
 *
 * @param base - The player to copy.
 * @param count - How many copies.
 * @param patch - Fields to change on every copy, such as `overseas`.
 * @returns The copies, with ids `base-1`, `base-2` and so on.
 */
function copies(
  base: Player,
  count: number,
  patch: Partial<Player> = {},
): Player[] {
  return Array.from({ length: count }, (_, index) => ({
    ...base,
    ...patch,
    id: `${base.id}-${patch.overseas ? "os-" : ""}${patch.category ?? "x"}-${index + 1}`,
    name: `${base.name} ${index + 1}`,
  }));
}

/**
 * Ravi's squad when the squad rules lock Batters: 13 bought, the 4 flex slots
 * spent on Bowlers, and a Wicket-keeper and an All-rounder still owed. Four
 * Indian capped, four uncapped and five overseas.
 */
export const lockedSquad: readonly Player[] = [
  ...copies(tilak, 3),
  pant,
  ...copies(jurel, 4, { role: "bowler", category: "uncapped", basePrice: 30 }),
  ...copies(bumrah, 4, { overseas: true }),
  { ...axar, id: "axar-os", name: "Axar Overseas", overseas: true },
];

/**
 * The auction with a Batter on the block while Ravi's squad is {@link lockedSquad}.
 *
 * @returns An auction in which the lot is locked for Ravi.
 */
export function lockedAuction(): Auction {
  const base = roomAuction();
  return {
    ...base,
    lot: {
      player: tilak,
      highBid: null,
      minimumBidLakhs: tilak.basePrice,
      endsAt: ROOM_NOW + 3_000,
    },
    purses: base.purses.map((purse) =>
      purse.guestId === "ravi"
        ? { ...purse, purseLakhs: 4000, squad: [...lockedSquad] }
        : purse,
    ),
  };
}
