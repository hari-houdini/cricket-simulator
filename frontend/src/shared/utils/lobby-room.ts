import type { Owner } from "../types/lobby.types";

/**
 * How a franchise tile looks and behaves for the viewer: free to pick, held by
 * another owner, held by the viewer, or picked by the viewer but not locked yet.
 */
export type FranchiseTone = "open" | "taken" | "yours" | "picked";

/**
 * What the lock button does for the viewer's current choice.
 *
 * - `none`: nothing is chosen, so there is nothing to lock.
 * - `locked`: the choice is already the viewer's locked franchise.
 * - `lock`: the viewer holds no franchise and has chosen one to lock.
 * - `move`: the viewer holds a franchise and has chosen another free one.
 */
export type ClaimAction =
  | { readonly kind: "none" }
  | { readonly kind: "locked"; readonly franchiseId: string }
  | { readonly kind: "lock"; readonly franchiseId: string }
  | { readonly kind: "move"; readonly franchiseId: string };

/**
 * The lobby's admin: the guest who created it. The game API makes the creator
 * the first owner, so the admin is the first owner in the list.
 *
 * @param owners - The lobby's owners, in join order.
 * @returns The first owner, or null when the lobby has none.
 */
export function lobbyAdmin(owners: readonly Owner[]): Owner | null {
  return owners[0] ?? null;
}

/**
 * Finds the owner who holds a franchise.
 *
 * @param owners - The lobby's owners.
 * @param franchiseId - The franchise to look up.
 * @returns The holder, or undefined when the franchise is free.
 */
export function franchiseHolder(
  owners: readonly Owner[],
  franchiseId: string,
): Owner | undefined {
  return owners.find((owner) => owner.franchiseId === franchiseId);
}

/**
 * Works out how one franchise tile looks for the viewer. A franchise another
 * owner holds is `taken`. The viewer's own lock is `yours`. A franchise the
 * viewer has chosen but not locked is `picked`.
 *
 * @param input.owners - The lobby's owners.
 * @param input.guestId - The viewer's guest ID.
 * @param input.franchiseId - The tile's franchise.
 * @param input.selected - The viewer's unlocked choice, or null.
 * @returns The tile's tone.
 */
export function franchiseTone(input: {
  readonly owners: readonly Owner[];
  readonly guestId: string;
  readonly franchiseId: string;
  readonly selected: string | null;
}): FranchiseTone {
  const holder = franchiseHolder(input.owners, input.franchiseId);
  if (holder) {
    return holder.guestId === input.guestId ? "yours" : "taken";
  }
  return input.selected === input.franchiseId ? "picked" : "open";
}

/**
 * Works out what the lock button does. The API has no way to release a
 * franchise, so a locked owner can only move to another free one.
 *
 * @param input.held - The franchise the viewer has locked, or null.
 * @param input.selected - The viewer's chosen franchise, or null.
 * @returns The action the button runs.
 */
export function claimAction(input: {
  readonly held: string | null;
  readonly selected: string | null;
}): ClaimAction {
  if (input.selected !== null && input.selected !== input.held) {
    return input.held === null
      ? { kind: "lock", franchiseId: input.selected }
      : { kind: "move", franchiseId: input.selected };
  }
  return input.held === null
    ? { kind: "none" }
    : { kind: "locked", franchiseId: input.held };
}
