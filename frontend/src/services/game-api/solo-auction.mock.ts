import { BID_TIMER_MS, SQUAD_SIZE } from "../../shared/const/auction.const";
import type { GameApi } from "../../shared/types/game-api.types";
import { squadLock } from "../../shared/utils/squad-composition";

/** The most lots a solo auction can open: the whole pool. */
const MOST_LOTS = 300;

/**
 * Plays one owner through an auction until their squad is full. The owner bids
 * the minimum on every lot they are not locked out of, and lets a locked lot
 * run to the hammer unsold, so the squad ends up legal under the squad rules.
 *
 * @param api - The game API under test.
 * @param code - The lobby code.
 * @param guestId - The owner who bids.
 * @param advance - Moves the test clock on by the given milliseconds.
 */
export async function playSoloAuction(
  api: GameApi,
  code: string,
  guestId: string,
  advance: (ms: number) => void,
): Promise<void> {
  for (let lot = 0; lot < MOST_LOTS; lot += 1) {
    const auction = await api.getAuction(code);
    const squad =
      auction.purses.find((purse) => purse.guestId === guestId)?.squad ?? [];
    if (auction.lot === null || squad.length >= SQUAD_SIZE) {
      break;
    }
    if (squadLock(squad, auction.lot.player) === null) {
      await api.placeBid({
        code,
        guestId,
        amountLakhs: auction.lot.minimumBidLakhs,
      });
    }
    advance(BID_TIMER_MS + 1);
  }
  // One read settles the final lot and marks the auction complete.
  await api.getAuction(code);
}

/**
 * Has the lobby admin, its first owner, open XI selection if the lobby is waiting on the
 * auction-ended screen. Does nothing in any other phase.
 *
 * @param api - The game API under test.
 * @param code - The lobby code.
 */
export async function openXiSelection(
  api: GameApi,
  code: string,
): Promise<void> {
  const lobby = await api.getLobby(code);
  const admin = lobby.owners[0]?.guestId;
  if (admin && lobby.phase === "auction-ended") {
    await api.proceed({ code, guestId: admin });
  }
}

/**
 * Has the lobby admin start the season if the lobby is waiting on the XIs-locked screen. Does
 * nothing in any other phase.
 *
 * @param api - The game API under test.
 * @param code - The lobby code.
 */
export async function startSeason(api: GameApi, code: string): Promise<void> {
  const lobby = await api.getLobby(code);
  const admin = lobby.owners[0]?.guestId;
  if (admin && lobby.phase === "xis-locked") {
    await api.proceed({ code, guestId: admin });
  }
}
