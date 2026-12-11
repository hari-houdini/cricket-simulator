import { array } from "zod";

import { BID_TIMER_MS, SQUAD_SIZE } from "../../shared/const/auction.const";
import { LEAGUE_MATCHES } from "../../shared/const/league.const";
import { XI_SIZE } from "../../shared/const/squad.const";
import { debugScenarioSchema } from "../../shared/types/debug-scenario.schema";
import type { DebugScenario } from "../../shared/types/debug-scenario.types";
import type { GameApi } from "../../shared/types/game-api.types";
import { advanceMatches, SEASON_STEPS } from "../game-api/advance-steps.mock";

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
    title: "Auction running",
    description: "The auction has started and the first lot is open.",
  },
  {
    id: "xi-picker",
    title: "Pick your starting XI",
    description:
      "The auction is over and the squads are full. Everyone but you has saved an XI.",
  },
  {
    id: "league",
    title: "League, 20 matches in",
    description: "The season is under way, with 20 league matches played.",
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
 * is skipped. A wicket-keeper is kept for each squad's last place, so every
 * squad can make a legal XI.
 *
 * @param context - The API, the viewer and the clock.
 * @param code - The lobby code.
 * @param guests - Every owner's guest ID.
 */
async function runAuction(
  context: Context,
  code: string,
  guests: readonly string[],
): Promise<void> {
  const { api, advance } = context;
  for (let turn = 0; turn < 2_000; turn += 1) {
    const auction = await api.getAuction(code);
    if (auction.status === "complete") {
      return;
    }
    if (auction.lot) {
      const start = turn % guests.length;
      const order = [...guests.slice(start), ...guests.slice(0, start)];
      for (const guestId of order) {
        const squad =
          auction.purses.find((purse) => purse.guestId === guestId)?.squad ??
          [];
        const hasKeeper = squad.some(
          (player) => player.role === "wicket-keeper",
        );
        const keeperNeeded = !hasKeeper && squad.length >= SQUAD_SIZE - 1;
        const isKeeper = auction.lot.player.role === "wicket-keeper";
        if (isKeeper ? hasKeeper : keeperNeeded) {
          continue;
        }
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
  const keeper = squad.players.find(
    (player) => player.role === "wicket-keeper",
  );
  const bowlers = squad.players.filter(
    (player) => player.role === "bowler" || player.role === "all-rounder",
  );
  const [captain, viceCaptain] = bowlers;
  if (!keeper || !captain || !viceCaptain) {
    throw new Error("The squad cannot make a legal starting XI.");
  }
  const chosen = [keeper, ...bowlers.slice(0, 4)];
  for (const player of squad.players) {
    if (chosen.length === XI_SIZE) {
      break;
    }
    if (!chosen.includes(player) && player.role !== "wicket-keeper") {
      chosen.push(player);
    }
  }
  await api.setStartingXi({
    code,
    guestId,
    playerIds: chosen.map((player) => player.id),
    captainId: captain.id,
    viceCaptainId: viceCaptain.id,
  });
}

/**
 * Builds a lobby up to the auction's end and saves an XI for the owners listed.
 *
 * @param context - The API, the viewer and the clock.
 * @param saveFor - Which owners save an XI: everyone, or everyone but the viewer.
 * @returns The lobby code.
 */
async function toSeasonStart(
  context: Context,
  saveFor: "everyone" | "others",
): Promise<string> {
  const { code, guests } = await openLobby(context, {
    adminIsYou: true,
    lockedBots: BOTS.length,
    youLock: true,
  });
  await context.api.startAuction({ code, guestId: context.guestId });
  await runAuction(context, code, guests);
  for (const guestId of guests) {
    if (saveFor === "everyone" || guestId !== context.guestId) {
      await saveLegalXi(context.api, code, guestId);
    }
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
    case "auction": {
      const lobby = await openLobby(context, {
        adminIsYou: true,
        lockedBots: BOTS.length,
        youLock: true,
      });
      await context.api.startAuction({
        code: lobby.code,
        guestId: context.guestId,
      });
      code = lobby.code;
      break;
    }
    case "xi-picker":
      code = await toSeasonStart(context, "others");
      break;
    case "league":
      code = await toSeasonStart(context, "everyone");
      await playMatches(context, code, 20);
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
