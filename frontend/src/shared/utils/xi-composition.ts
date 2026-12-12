import {
  XI_FLEX_SLOTS,
  XI_MAX_OVERSEAS,
  XI_MIN_UNCAPPED,
  XI_ROLE_MINIMUMS,
  XI_SIZE,
} from "../const/squad.const";
import type { Player } from "../types/player.types";
import type { XiBlock } from "../types/refusal.types";
import { playerGroup } from "./squad-composition";

/** The roles in the order the XI rules list them. */
export const XI_ROLE_ORDER = [
  "batter",
  "wicket-keeper",
  "all-rounder",
  "bowler",
] as const;

/** One role's progress towards its XI minimum. */
export type XiRoleProgress = {
  readonly role: (typeof XI_ROLE_ORDER)[number];
  readonly have: number;
  readonly need: number;
  /** True once the minimum is met. */
  readonly met: boolean;
};

/** Where an XI stands against every rule, for the rules strip. */
export type XiProgress = {
  readonly size: number;
  readonly roles: readonly XiRoleProgress[];
  /** Flex slots used: players beyond the role minimums, capped at {@link XI_FLEX_SLOTS}. */
  readonly flexUsed: number;
  readonly overseas: number;
  readonly uncapped: number;
  /** True while the overseas count is within {@link XI_MAX_OVERSEAS}. */
  readonly overseasOk: boolean;
  /** True once {@link XI_MIN_UNCAPPED} uncapped Indian players are in. */
  readonly uncappedMet: boolean;
};

/**
 * Measures an XI (or a part of one) against the XI rules.
 *
 * @param xi - The players picked so far.
 * @returns The counts and which rules are met.
 */
export function xiProgress(xi: readonly Player[]): XiProgress {
  const roles = XI_ROLE_ORDER.map((role) => {
    const have = xi.filter((player) => player.role === role).length;
    const need = XI_ROLE_MINIMUMS[role];
    return { role, have, need, met: have >= need };
  });
  const reserved = roles.reduce(
    (total, entry) => total + Math.min(entry.have, entry.need),
    0,
  );
  const overseas = xi.filter(
    (player) => playerGroup(player) === "overseas",
  ).length;
  const uncapped = xi.filter(
    (player) => playerGroup(player) === "uncapped",
  ).length;
  return {
    size: xi.length,
    roles,
    flexUsed: Math.max(0, Math.min(XI_FLEX_SLOTS, xi.length - reserved)),
    overseas,
    uncapped,
    overseasOk: overseas <= XI_MAX_OVERSEAS,
    uncappedMet: uncapped >= XI_MIN_UNCAPPED,
  };
}

/**
 * Names the first XI composition rule a full XI breaks, in the order the rules
 * are listed. The size, duplicate and captain checks live in `startingXiBlock`.
 *
 * @param xi - Exactly {@link XI_SIZE} players.
 * @returns The rule broken, or null when the composition is legal.
 */
export function xiCompositionBlock(xi: readonly Player[]): XiBlock | null {
  const progress = xiProgress(xi);
  const [batters, keepers, allRounders, bowlers] = progress.roles;
  if (batters && !batters.met) {
    return "too-few-batters";
  }
  if (keepers && !keepers.met) {
    return "no-wicket-keeper";
  }
  if (allRounders && !allRounders.met) {
    return "too-few-all-rounders";
  }
  if (bowlers && !bowlers.met) {
    return "too-few-bowlers";
  }
  if (!progress.overseasOk) {
    return "too-many-overseas";
  }
  if (!progress.uncappedMet) {
    return "too-few-uncapped";
  }
  return null;
}

/**
 * Lists every way to add players to `kept` to make a legal XI, as arrays of the
 * added players. The squad is 15, so the search is at most 1,365 subsets.
 */
function legalCompletions(
  squad: readonly Player[],
  kept: readonly Player[],
): Player[][] {
  const keptIds = new Set(kept.map((player) => player.id));
  const pool = squad.filter((player) => !keptIds.has(player.id));
  const need = XI_SIZE - kept.length;
  const found: Player[][] = [];
  if (need < 0 || need > pool.length) {
    return found;
  }
  const walk = (start: number, chosen: Player[]) => {
    if (chosen.length === need) {
      if (xiCompositionBlock([...kept, ...chosen]) === null) {
        found.push([...chosen]);
      }
      return;
    }
    for (const [offset, player] of pool.slice(start).entries()) {
      chosen.push(player);
      walk(start + offset + 1, chosen);
      chosen.pop();
    }
  };
  walk(0, []);
  return found;
}

/** A player's overall rating, used to order a strongest XI. */
function rating(player: Player): number {
  return player.batting + player.bowling + player.fielding;
}

/**
 * Completes a part-picked XI into a legal one. With `pick` it chooses at random
 * (the timeout fill: "the game fills the empty places at random from the
 * squad"); without it, the strongest legal completion.
 *
 * @param squad - The owner's squad.
 * @param keptIds - Players already placed, in their order. They stay in place.
 * @param pick - A random number in [0, 1) for the random fill, or omitted.
 * @returns The XI as player ids, the kept players first, or null when no legal XI exists.
 */
export function completeXi(
  squad: readonly Player[],
  keptIds: readonly string[],
  pick?: number,
): string[] | null {
  const byId = new Map(squad.map((player) => [player.id, player]));
  const kept = keptIds.flatMap((id) => byId.get(id) ?? []);
  const options = legalCompletions(squad, kept);
  if (options.length === 0) {
    return null;
  }
  let chosen: Player[];
  if (pick === undefined) {
    const strength = (added: readonly Player[]) =>
      added.reduce((total, player) => total + rating(player), 0);
    chosen = options.reduce((best, option) =>
      strength(option) > strength(best) ? option : best,
    );
  } else {
    const index = Math.min(
      options.length - 1,
      Math.floor(pick * options.length),
    );
    // The index is clamped to the options, so the lookup always finds one.
    chosen = options[index] as Player[];
  }
  const added = [...chosen].sort((left, right) => rating(right) - rating(left));
  return [...kept, ...added].map((player) => player.id);
}
