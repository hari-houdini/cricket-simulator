import { XI_MAX_OVERSEAS, XI_SIZE } from "../const/squad.const";
import type { Player } from "../types/player.types";
import { playerGroup } from "./squad-composition";
import { completeXi } from "./xi-composition";
import { moveInOrder } from "./xi-order";

/**
 * The starting XI as the owner is building it: the batting order so far, the
 * impact player, and the captain and vice-captain, each unset until picked.
 */
export type XiDraft = {
  readonly order: readonly string[];
  readonly impactId: string | null;
  readonly captainId: string | null;
  readonly viceCaptainId: string | null;
};

/** Why a player cannot be added to the XI. */
export type XiAddBlock = "full" | "overseas-cap";

/** A draft with nothing picked. */
export const EMPTY_XI_DRAFT: XiDraft = {
  order: [],
  impactId: null,
  captainId: null,
  viceCaptainId: null,
};

/**
 * Starts a draft from a saved XI.
 *
 * @param saved - The saved XI, or null.
 * @returns The draft to edit.
 */
export function draftFromSaved(
  saved: {
    readonly playerIds: readonly string[];
    readonly captainId: string;
    readonly viceCaptainId: string;
    readonly impactPlayerId?: string | null | undefined;
  } | null,
): XiDraft {
  if (!saved) {
    return EMPTY_XI_DRAFT;
  }
  return {
    order: [...saved.playerIds],
    impactId: saved.impactPlayerId ?? null,
    captainId: saved.captainId,
    viceCaptainId: saved.viceCaptainId,
  };
}

/**
 * Says whether a player can be added to the XI now.
 *
 * @param draft - The draft.
 * @param players - The squad.
 * @param id - The player to add.
 * @returns The reason the add is refused, or null when it is allowed.
 */
export function addBlock(
  draft: XiDraft,
  players: readonly Player[],
  id: string,
): XiAddBlock | null {
  if (draft.order.length >= XI_SIZE) {
    return "full";
  }
  const player = players.find((item) => item.id === id);
  if (player && playerGroup(player) === "overseas") {
    const overseas = draft.order.filter((orderId) => {
      const inXi = players.find((item) => item.id === orderId);
      return inXi !== undefined && playerGroup(inXi) === "overseas";
    }).length;
    if (overseas >= XI_MAX_OVERSEAS) {
      return "overseas-cap";
    }
  }
  return null;
}

/**
 * Adds a player to the end of the batting order. An added player stops being the
 * impact player. A blocked add returns the draft unchanged.
 *
 * @param draft - The draft.
 * @param players - The squad.
 * @param id - The player to add.
 * @returns The new draft.
 */
export function addToXi(
  draft: XiDraft,
  players: readonly Player[],
  id: string,
): XiDraft {
  if (draft.order.includes(id) || addBlock(draft, players, id) !== null) {
    return draft;
  }
  return {
    ...draft,
    order: [...draft.order, id],
    impactId: draft.impactId === id ? null : draft.impactId,
  };
}

/**
 * Takes a player out of the XI, and out of any captaincy.
 *
 * @param draft - The draft.
 * @param id - The player to remove.
 * @returns The new draft.
 */
export function removeFromXi(draft: XiDraft, id: string): XiDraft {
  return {
    ...draft,
    order: draft.order.filter((item) => item !== id),
    captainId: draft.captainId === id ? null : draft.captainId,
    viceCaptainId: draft.viceCaptainId === id ? null : draft.viceCaptainId,
  };
}

/**
 * Moves a player to a position in the batting order.
 *
 * @param draft - The draft.
 * @param id - The player to move.
 * @param index - The new position, from 0.
 * @returns The new draft.
 */
export function moveInDraft(
  draft: XiDraft,
  id: string,
  index: number,
): XiDraft {
  return { ...draft, order: moveInOrder(draft.order, id, index) };
}

/**
 * Makes a player captain, or clears the captaincy. A player cannot be both captain and vice-captain.
 *
 * @param draft - The draft.
 * @param id - The player, who must be in the XI.
 * @returns The new draft.
 */
export function toggleCaptain(draft: XiDraft, id: string): XiDraft {
  if (!draft.order.includes(id)) {
    return draft;
  }
  return {
    ...draft,
    captainId: draft.captainId === id ? null : id,
    viceCaptainId: draft.viceCaptainId === id ? null : draft.viceCaptainId,
  };
}

/**
 * Makes a player vice-captain, or clears the role.
 *
 * @param draft - The draft.
 * @param id - The player, who must be in the XI.
 * @returns The new draft.
 */
export function toggleViceCaptain(draft: XiDraft, id: string): XiDraft {
  if (!draft.order.includes(id)) {
    return draft;
  }
  return {
    ...draft,
    viceCaptainId: draft.viceCaptainId === id ? null : id,
    captainId: draft.captainId === id ? null : draft.captainId,
  };
}

/**
 * Names a player outside the XI as the impact player, or clears the choice.
 *
 * @param draft - The draft.
 * @param id - The bench player.
 * @returns The new draft.
 */
export function toggleImpact(draft: XiDraft, id: string): XiDraft {
  if (draft.order.includes(id)) {
    return draft;
  }
  return { ...draft, impactId: draft.impactId === id ? null : id };
}

/** Picks an item at random, or null from an empty list. */
function pickOne(items: readonly string[], roll: () => number): string | null {
  const index = Math.min(items.length - 1, Math.floor(roll() * items.length));
  return items[index] ?? null;
}

/**
 * The timeout fill: keeps what the owner picked, fills the empty places at
 * random from the squad so the XI is legal, then names a captain, a
 * vice-captain and an impact player wherever they are unset. If the owner's
 * picks make a legal XI impossible, the XI is filled from scratch.
 *
 * @param draft - The draft when the timer ran out.
 * @param players - The squad.
 * @param roll - A random number source returning values in [0, 1), seeded by the lobby.
 * @returns The completed draft, and the player ids the game placed (the XI places and the impact player), or null when the squad has no legal XI.
 */
export function autoFillDraft(
  draft: XiDraft,
  players: readonly Player[],
  roll: () => number,
): { readonly draft: XiDraft; readonly autoIds: readonly string[] } | null {
  const kept = draft.order.filter((id) => players.some((p) => p.id === id));
  const order =
    completeXi(players, kept, roll()) ?? completeXi(players, [], roll());
  if (!order) {
    return null;
  }
  const placed = order.filter((id) => !draft.order.includes(id));
  const pick = (current: string | null, pool: readonly string[]) => {
    if (current !== null && pool.includes(current)) {
      return { id: current, auto: false };
    }
    return { id: pickOne(pool, roll), auto: true };
  };
  const captain = pick(draft.captainId, order);
  const vice = pick(
    draft.viceCaptainId === captain.id ? null : draft.viceCaptainId,
    order.filter((id) => id !== captain.id),
  );
  const benchIds = players.map((p) => p.id).filter((id) => !order.includes(id));
  const impact = pick(draft.impactId, benchIds);
  return {
    draft: {
      order,
      captainId: captain.id,
      viceCaptainId: vice.id,
      impactId: impact.id,
    },
    autoIds: impact.auto && impact.id ? [...placed, impact.id] : placed,
  };
}
