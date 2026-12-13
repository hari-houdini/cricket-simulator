import { array } from "zod";
import { BID_TIMER_MS, SQUAD_SIZE } from "../../shared/const/auction.const";
import { LEAGUE_MATCHES } from "../../shared/const/league.const";
import type { Auction } from "../../shared/types/auction.types";
import { debugScenarioSchema } from "../../shared/types/debug-scenario.schema";
import type { DebugScenario } from "../../shared/types/debug-scenario.types";
import type { GameApi } from "../../shared/types/game-api.types";
import { squadLock } from "../../shared/utils/squad-composition";
import { advanceMatches, SEASON_STEPS } from "../game-api/advance-steps.mock";
import { legalXiSelection } from "../game-api/legal-xi.mock";

/** An owner a scenario seats in the lobby, besides the viewer. */
type Seat = {
  readonly guestId: string;
  readonly displayName: string;
  /** The franchise this owner locks when the scenario asks for locks. */
  readonly franchiseId: string;
};

/** The owners a scenario can seat, in join order. The first is the admin when the viewer is not. */
const BOTS: readonly Seat[] = [
  { guestId: "debug-asha", displayName: "Asha", franchiseId: "mi" },
  { guestId: "debug-meera", displayName: "Meera", franchiseId: "csk" },
  { guestId: "debug-dev", displayName: "Dev", franchiseId: "kkr" },
];

/** The franchise the viewer locks in scenarios where they hold one. */
const YOUR_FRANCHISE = "rcb";

/** The name the viewer is given in every scenario. */
const YOUR_NAME = "Ravi";

/** The scenarios, in journey order. The runner takes an `id`. */
export const DEBUG_SCENARIOS: readonly DebugScenario[] = array(
  debugScenarioSchema,
).parse([
  {
    id: "team-picker",
    title: "Team picker",
    description:
      "You joined Asha’s lobby. Two owners have locked franchises, and you have not picked yet.",
  },
  {
    id: "waiting-admin",
    title: "Waiting room, you are admin",
    description:
      "You created the lobby. Three owners have joined and locked, and you have not picked yet.",
  },
  {
    id: "ready-to-start",
    title: "Ready to start",
    description:
      "Every owner has locked a franchise, so the auction can start.",
  },
  {
    id: "auction",
    title: "Auction: lot open, no bids",
    description:
      "The auction has started and the first lot is open with no bids.",
  },
  {
    id: "auction-rival-leads",
    title: "Auction: a rival leads",
    description: "Another owner holds the high bid, and you can outbid them.",
  },
  {
    id: "auction-you-lead",
    title: "Auction: you lead",
    description:
      "You hold the high bid, so the bid button is off until someone outbids you.",
  },
  {
    id: "auction-mid",
    title: "Auction: mid-way",
    description:
      "Some lots are sold and some went unsold, so the bid log and unsold pool have entries. A rival leads the open lot.",
  },
  {
    id: "auction-cant-afford",
    title: "Auction: next bid is over your purse",
    description:
      "A rival leads and the next bid is more than you have left, so you cannot bid on this lot.",
  },
  {
    id: "auction-squad-full",
    title: "Auction: you are out, squad full",
    description:
      "You hold all 15 players, so you can only watch the rest of the auction.",
  },
  {
    id: "auction-purse-empty",
    title: "Auction: you are out, purse spent",
    description:
      "You have less than the lowest base price left, with places still open in your squad.",
  },
  {
    id: "auction-closing",
    title: "Auction: timer about to close",
    description:
      "A rival leads and the lot has a few seconds left, so the timer is red and says Closing.",
  },
  {
    id: "auction-rule-locked",
    title: "Auction: bid locked by the squad rules",
    description:
      "You hold enough of one role, so the open lot is locked for you and the card explains why.",
  },
  {
    id: "auction-late",
    title: "Auction: late, long records",
    description:
      "Twenty lots are settled, so the sold list, the unsold pool and the bid log are all long and the squads are part full.",
  },
  {
    id: "auction-endgame",
    title: "Auction: endgame, most owners are out",
    description:
      "All but two squads are full, so most of the owners list reads as out and only two owners can still bid.",
  },
  {
    id: "auction-rival-out",
    title: "Auction: a rival is out",
    description:
      "One rival owns a full squad, so the owners list shows them as out while the rest keep bidding.",
  },
  {
    id: "auction-complete",
    title: "Auction ended: you are the admin",
    description:
      "Every lot is settled and the squads are full. You are the admin, so you open XI selection.",
  },
  {
    id: "auction-complete-waiting",
    title: "Auction ended: waiting for the admin",
    description:
      "The same screen as another owner sees it: you wait for the admin to open XI selection.",
  },
  {
    id: "xi-picker",
    title: "Pick your starting XI",
    description:
      "The auction is over and the squads are full. Everyone but you has saved an XI.",
  },
  {
    id: "xis-locked",
    title: "XIs locked: you are the admin",
    description:
      "Every owner has locked an XI. You are the admin, so you start the season.",
  },
  {
    id: "xis-locked-waiting",
    title: "XIs locked: waiting for the admin",
    description:
      "The same screen as another owner sees it: you wait for the admin to start the season.",
  },
  {
    id: "league",
    title: "League, 20 matches in",
    description: "The season is under way, with 20 league matches played.",
  },
  {
    id: "league-ended",
    title: "League over: you are the admin",
    description:
      "All 70 matches are played and the top four are through. You are the admin, so you start the playoffs.",
  },
  {
    id: "league-ended-waiting",
    title: "League over: waiting for the admin",
    description:
      "The same screen as another owner sees it: you wait for the admin to start the playoffs.",
  },
  {
    id: "playoffs",
    title: "Playoffs under way",
    description: "The league is over and the first playoff match is played.",
  },
  {
    id: "season-complete",
    title: "Season complete",
    description: "Every match is played, and the awards are ready.",
  },
]);

/** What a scenario needs from the debug tools. */
type Context = {
  readonly api: GameApi;
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** Skips the shared clock ahead, in milliseconds. */
  readonly advance: (ms: number) => void;
};

/**
 * Creates a lobby and fills it: the owners join, some lock franchises, and the
 * viewer optionally locks one.
 *
 * @param context - The API, the viewer and the clock.
 * @param options.adminIsYou - Whether the viewer creates the lobby.
 * @param options.lockedBots - How many other owners lock their franchise.
 * @param options.youLock - Whether the viewer locks a franchise.
 * @returns The lobby code and every guest in it, in join order.
 */
async function openLobby(
  context: Context,
  options: {
    readonly adminIsYou: boolean;
    readonly lockedBots: number;
    readonly youLock: boolean;
  },
): Promise<{ code: string; guests: readonly string[] }> {
  const { api, guestId } = context;
  const you = { guestId, displayName: YOUR_NAME };
  const [adminBot, ...otherBots] = BOTS;
  const creator = options.adminIsYou ? you : adminBot;
  const joiners = options.adminIsYou ? BOTS : [...otherBots, you];
  if (!creator) {
    throw new Error("No owner to create the lobby.");
  }
  const lobby = await api.createLobby({
    name: "Sunday League",
    guestId: creator.guestId,
    displayName: creator.displayName,
  });
  for (const guest of joiners) {
    await api.joinLobby({
      code: lobby.code,
      guestId: guest.guestId,
      displayName: guest.displayName,
    });
  }
  for (const bot of BOTS.slice(0, options.lockedBots)) {
    await api.claimFranchise({
      code: lobby.code,
      guestId: bot.guestId,
      franchiseId: bot.franchiseId,
    });
  }
  if (options.youLock) {
    await api.claimFranchise({
      code: lobby.code,
      guestId,
      franchiseId: YOUR_FRANCHISE,
    });
  }
  return {
    code: lobby.code,
    guests: [creator.guestId, ...joiners.map((guest) => guest.guestId)],
  };
}

/**
 * Plays the auction to its end. Each lot goes to the first owner who can bid
 * the minimum, the first bidder rotates so every squad fills, and the lot timer
 * is skipped. The squad rules lock a player a squad cannot take, so every
 * squad ends legal and can make a legal XI.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param guests - Every owner's guest ID.
 * @param stop - Stops the auction early, where it stands, when it returns `true`.
 */
async function runAuction(
  context: Context,
  code: string,
  guests: readonly string[],
  stop?: (auction: Auction) => boolean,
): Promise<void> {
  const { api, advance } = context;
  for (let turn = 0; turn < 2_000; turn += 1) {
    const auction = await api.getAuction(code);
    if (auction.status === "complete" || stop?.(auction)) {
      return;
    }
    if (auction.lot) {
      const start = turn % guests.length;
      const order = [...guests.slice(start), ...guests.slice(0, start)];
      for (const guestId of order) {
        try {
          await api.placeBid({
            code,
            guestId,
            amountLakhs: auction.lot.minimumBidLakhs,
          });
          break;
        } catch {
          // This owner cannot bid on the lot, so the next one tries.
        }
      }
    }
    advance(BID_TIMER_MS + 1);
  }
  throw new Error("The auction did not finish.");
}

/**
 * Saves a legal XI for an owner: a wicket-keeper, enough bowling options, and a
 * bowler as captain and vice-captain.
 *
 * @param api - The game API.
 * @param code - The lobby code.
 * @param guestId - The owner saving the XI.
 */
async function saveLegalXi(
  api: GameApi,
  code: string,
  guestId: string,
): Promise<void> {
  const squad = await api.getSquad({ code, guestId });
  const selection = legalXiSelection(squad.players);
  await api.setStartingXi({
    code,
    guestId,
    ...selection,
  });
}

/**
 * Opens a lobby with every owner locked in, and starts its auction.
 *
 * @param context - The API, the viewer and the clock.
 * @returns The lobby code and every owner's guest ID.
 */
async function startedAuction(
  context: Context,
): Promise<{ code: string; guests: readonly string[] }> {
  const lobby = await openLobby(context, {
    adminIsYou: true,
    lockedBots: BOTS.length,
    youLock: true,
  });
  await context.api.startAuction({
    code: lobby.code,
    guestId: context.guestId,
  });
  return lobby;
}

/**
 * Reads the lot that is open now.
 *
 * @param api - The game API.
 * @param code - The lobby code.
 * @returns The auction and its open lot.
 * @throws {Error} When no lot is open.
 */
async function openLot(api: GameApi, code: string) {
  const auction = await api.getAuction(code);
  if (!auction.lot) {
    throw new Error("No lot is open.");
  }
  return { auction, lot: auction.lot };
}

/**
 * Lets the open lot's timer run out, so the hammer falls and the next lot opens.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 */
async function lapseLot(context: Context, code: string): Promise<void> {
  context.advance(BID_TIMER_MS + 1);
  await context.api.getAuction(code);
}

/**
 * Places the minimum bid on the open lot for one owner.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param guestId - The owner who bids.
 */
async function bidMinimum(
  context: Context,
  code: string,
  guestId: string,
): Promise<void> {
  const { lot } = await openLot(context.api, code);
  await context.api.placeBid({
    code,
    guestId,
    amountLakhs: lot.minimumBidLakhs,
  });
}

/**
 * Fills one owner's squad: they bid the minimum on every lot the squad rules
 * leave open to them and let the rest lapse, so the squad ends legal.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param guestId - The owner whose squad fills.
 * @throws {Error} When the squad is not full by the end of the pool.
 */
async function fillSquad(
  context: Context,
  code: string,
  guestId: string,
): Promise<void> {
  for (let lot = 0; lot < 300; lot += 1) {
    const auction = await context.api.getAuction(code);
    const squad =
      auction.purses.find((item) => item.guestId === guestId)?.squad ?? [];
    if (squad.length >= SQUAD_SIZE) {
      return;
    }
    if (auction.lot && squadLock(squad, auction.lot.player) === null) {
      await bidMinimum(context, code, guestId);
    }
    await lapseLot(context, code);
  }
  throw new Error("The squad did not fill.");
}

/**
 * Has the bot owners take turns bidding, never twice in a row, until the next
 * minimum bid meets a condition.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param done - Receives the next minimum bid, and returns `true` to stop.
 * @throws {Error} When the condition is not met within the bid limit.
 */
async function botsRaiseUntil(
  context: Context,
  code: string,
  done: (minimumLakhs: number) => boolean,
): Promise<void> {
  for (let turn = 0; turn < 600; turn += 1) {
    const { lot } = await openLot(context.api, code);
    if (done(lot.minimumBidLakhs)) {
      return;
    }
    const bot = BOTS.find((seat) => seat.guestId !== lot.highBid?.guestId);
    if (!bot) {
      throw new Error("No bot owner can bid.");
    }
    await bidMinimum(context, code, bot.guestId);
  }
  throw new Error("The bidding did not reach the target.");
}

/**
 * Makes the viewer win the open lot at a high price, so their purse drops to
 * about the amount asked. The bots bid up and the viewer places the last bid.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param leaveLakhs - How much the viewer should have left, on the bid grid.
 * @throws {Error} When the target cannot be reached on the bid steps.
 */
async function spendDownTo(
  context: Context,
  code: string,
  leaveLakhs: number,
): Promise<void> {
  const { auction } = await openLot(context.api, code);
  const purse =
    auction.purses.find((item) => item.guestId === context.guestId)
      ?.purseLakhs ?? 0;
  const target = purse - leaveLakhs;
  await botsRaiseUntil(context, code, (minimum) => minimum >= target);
  await bidMinimum(context, code, context.guestId);
  await lapseLot(context, code);
}

/**
 * Reads how much the viewer has left.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @returns The viewer's purse, in lakhs.
 */
async function viewerPurse(context: Context, code: string): Promise<number> {
  const auction = await context.api.getAuction(code);
  return (
    auction.purses.find((item) => item.guestId === context.guestId)
      ?.purseLakhs ?? 0
  );
}

/** How long the closing scenario leaves on the lot, long enough to survive the page load. */
const CLOSING_LEFT_MS = 4000;

/**
 * Has the viewer buy at the base price, and let the rest lapse, until the open lot is one the
 * squad rules lock them out of.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @throws {Error} When no lot ever becomes locked for the viewer.
 */
async function lockViewerOut(context: Context, code: string): Promise<void> {
  for (let lot = 0; lot < 300; lot += 1) {
    const { auction, lot: open } = await openLot(context.api, code);
    const squad =
      auction.purses.find((item) => item.guestId === context.guestId)?.squad ??
      [];
    if (squadLock(squad, open.player) !== null) {
      return;
    }
    await bidMinimum(context, code, context.guestId);
    await lapseLot(context, code);
  }
  throw new Error("No lot became locked for the viewer.");
}

/**
 * Settles lots with a mix of outcomes: every fourth lot lapses unsold, and on the rest two
 * owners take turns bidding, so the sold list, the unsold pool and the bid log all grow.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param guests - Every owner's guest ID.
 * @param lots - How many lots to settle.
 */
async function playMixedLots(
  context: Context,
  code: string,
  guests: readonly string[],
  lots: number,
): Promise<void> {
  for (let turn = 0; turn < lots * 4; turn += 1) {
    const auction = await context.api.getAuction(code);
    if (
      auction.status === "complete" ||
      auction.sold.length + auction.unsold.length >= lots
    ) {
      return;
    }
    if (auction.lot && turn % 4 !== 3) {
      const first = guests[turn % guests.length];
      const second = guests[(turn + 1) % guests.length];
      for (const guestId of [first, second, first]) {
        if (!guestId) {
          continue;
        }
        try {
          await bidMinimum(context, code, guestId);
        } catch {
          // This owner cannot bid on the lot, so the next one tries.
        }
      }
    }
    context.advance(BID_TIMER_MS + 1);
  }
}

/**
 * Builds the auction substates: who leads, who is out, and what the records hold.
 *
 * @param id - The substate's id.
 * @param context - The API, the viewer and the clock.
 * @returns The lobby code.
 * @throws {Error} When the id is not an auction substate.
 */
async function auctionSubstate(id: string, context: Context): Promise<string> {
  const { guestId } = context;
  const first = BOTS[0];
  if (!first) {
    throw new Error("No bot owner.");
  }
  if (id === "auction-complete") {
    const lobby = await startedAuction(context);
    await runAuction(context, lobby.code, lobby.guests);
    return lobby.code;
  }
  if (id === "auction-complete-waiting") {
    return (await endedAuction(context, false)).code;
  }
  const lobby = await startedAuction(context);
  const { code } = lobby;
  switch (id) {
    case "auction":
      break;
    case "auction-rival-leads":
      await bidMinimum(context, code, first.guestId);
      break;
    case "auction-you-lead":
      await bidMinimum(context, code, guestId);
      break;
    case "auction-mid": {
      // A rival wins lot 1 after a short fight, lot 2 lapses, you win lot 3,
      // lots 4 and 5 lapse, and a rival opens the bidding on lot 6.
      await bidMinimum(context, code, first.guestId);
      await bidMinimum(context, code, guestId);
      await bidMinimum(context, code, first.guestId);
      await lapseLot(context, code);
      await lapseLot(context, code);
      await bidMinimum(context, code, guestId);
      await lapseLot(context, code);
      await lapseLot(context, code);
      await lapseLot(context, code);
      await bidMinimum(context, code, first.guestId);
      break;
    }
    case "auction-cant-afford": {
      // Spend the viewer down to ₹3.5cr on lot 1, then let the bots push lot 2
      // past what is left.
      await spendDownTo(context, code, 350);
      const purse = await viewerPurse(context, code);
      await botsRaiseUntil(context, code, (minimum) => minimum > purse);
      break;
    }
    case "auction-squad-full": {
      await fillSquad(context, code, guestId);
      await bidMinimum(context, code, first.guestId);
      break;
    }
    case "auction-closing": {
      await bidMinimum(context, code, first.guestId);
      context.advance(BID_TIMER_MS - CLOSING_LEFT_MS);
      break;
    }
    case "auction-rule-locked": {
      await lockViewerOut(context, code);
      break;
    }
    case "auction-late": {
      // Every fourth lot lapses unsold, and the rest are fought over by two owners.
      await playMixedLots(context, code, lobby.guests, 20);
      break;
    }
    case "auction-endgame": {
      // Rotating bidders fill squads until only two owners still have places.
      await runAuction(
        context,
        code,
        lobby.guests,
        (auction) =>
          auction.lot !== null &&
          auction.purses.filter((purse) => purse.squad.length >= SQUAD_SIZE)
            .length >=
            auction.purses.length - 2,
      );
      break;
    }
    case "auction-rival-out": {
      await fillSquad(context, code, first.guestId);
      await bidMinimum(context, code, guestId);
      break;
    }
    case "auction-purse-empty": {
      // Spend down to ₹4.5cr, then win a second lot for all of it.
      await spendDownTo(context, code, 450);
      await spendDownTo(context, code, 0);
      await bidMinimum(context, code, first.guestId);
      break;
    }
    default:
      throw new Error(`No debug scenario named "${id}".`);
  }
  return code;
}

/**
 * Builds a lobby and plays its auction to the end, which leaves it on the auction-ended screen.
 *
 * @param context - The API, the viewer and the clock.
 * @param adminIsYou - Whether the viewer is the lobby admin.
 * @returns The lobby code and every owner's guest ID.
 */
async function endedAuction(
  context: Context,
  adminIsYou: boolean,
): Promise<{ code: string; guests: readonly string[] }> {
  const lobby = await openLobby(context, {
    adminIsYou,
    lockedBots: BOTS.length,
    youLock: true,
  });
  await context.api.startAuction({
    code: lobby.code,
    guestId: context.guestId,
  });
  await runAuction(context, lobby.code, lobby.guests);
  return lobby;
}

/**
 * Has the lobby admin, its first owner, move the lobby past its waiting screen.
 *
 * @param api - The game API.
 * @param code - The lobby code.
 */
async function adminProceeds(api: GameApi, code: string): Promise<void> {
  const admin = (await api.getLobby(code)).owners[0]?.guestId;
  if (!admin) {
    throw new Error("The lobby has no admin.");
  }
  await api.proceed({ code, guestId: admin });
}

/**
 * Builds a lobby up to the auction's end, opens XI selection, and saves an XI for the owners
 * listed. Then, if asked, the admin starts the season.
 *
 * @param context - The API, the viewer and the clock.
 * @param saveFor - Which owners save an XI: everyone, or everyone but the viewer.
 * @param options.adminIsYou - Whether the viewer is the lobby admin. Defaults to true.
 * @param options.start - Whether the admin starts the season once every XI is locked. Defaults to true.
 * @returns The lobby code.
 */
async function toSeasonStart(
  context: Context,
  saveFor: "everyone" | "others",
  options: { readonly adminIsYou?: boolean; readonly start?: boolean } = {},
): Promise<string> {
  const { code, guests } = await endedAuction(
    context,
    options.adminIsYou ?? true,
  );
  await adminProceeds(context.api, code);
  for (const guestId of guests) {
    if (saveFor === "everyone" || guestId !== context.guestId) {
      await saveLegalXi(context.api, code, guestId);
    }
  }
  if (saveFor === "everyone" && (options.start ?? true)) {
    await adminProceeds(context.api, code);
  }
  return code;
}

/**
 * Plays matches on the season clock.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param steps - How many matches to play.
 */
async function playMatches(
  context: Context,
  code: string,
  steps: number,
): Promise<void> {
  await advanceMatches(context.api, code, steps, context.advance);
}

/**
 * Builds the state a scenario describes, using only the public game API, and
 * returns the route to open. The mock API keeps the lobby in memory, so the
 * lobby lives until the page is reloaded.
 *
 * @param id - The scenario's `id`, from {@link DEBUG_SCENARIOS}.
 * @param context - The API, the viewer's guest ID, and a function that skips the clock ahead.
 * @returns The route to open, such as `/lobby/ABC123`.
 * @throws {Error} When the id matches no scenario, or the state could not be built.
 */
export async function runDebugScenario(
  id: string,
  context: Context,
): Promise<string> {
  let code: string;
  switch (id) {
    case "team-picker":
      code = (
        await openLobby(context, {
          adminIsYou: false,
          lockedBots: 2,
          youLock: false,
        })
      ).code;
      break;
    case "waiting-admin":
      code = (
        await openLobby(context, {
          adminIsYou: true,
          lockedBots: BOTS.length,
          youLock: false,
        })
      ).code;
      break;
    case "ready-to-start":
      code = (
        await openLobby(context, {
          adminIsYou: true,
          lockedBots: BOTS.length,
          youLock: true,
        })
      ).code;
      break;
    case "auction":
    case "auction-rival-leads":
    case "auction-you-lead":
    case "auction-mid":
    case "auction-cant-afford":
    case "auction-squad-full":
    case "auction-purse-empty":
    case "auction-closing":
    case "auction-rule-locked":
    case "auction-late":
    case "auction-endgame":
    case "auction-rival-out":
    case "auction-complete":
    case "auction-complete-waiting":
      code = await auctionSubstate(id, context);
      break;
    case "xi-picker":
      code = await toSeasonStart(context, "others");
      break;
    case "xis-locked":
      code = await toSeasonStart(context, "everyone", { start: false });
      break;
    case "xis-locked-waiting":
      code = await toSeasonStart(context, "everyone", {
        adminIsYou: false,
        start: false,
      });
      break;
    case "league":
      code = await toSeasonStart(context, "everyone");
      await playMatches(context, code, 20);
      break;
    case "league-ended":
      code = await toSeasonStart(context, "everyone");
      await playMatches(context, code, LEAGUE_MATCHES);
      break;
    case "league-ended-waiting":
      code = await toSeasonStart(context, "everyone", { adminIsYou: false });
      await playMatches(context, code, LEAGUE_MATCHES);
      break;
    case "playoffs":
      code = await toSeasonStart(context, "everyone");
      await playMatches(context, code, LEAGUE_MATCHES + 1);
      break;
    case "season-complete":
      code = await toSeasonStart(context, "everyone");
      await playMatches(context, code, SEASON_STEPS);
      break;
    default:
      throw new Error(`No debug scenario named "${id}".`);
  }
  return `/lobby/${code}`;
}
