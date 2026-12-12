/**
 * Moves one id to a new position in an ordered list, leaving the rest in order.
 *
 * @param order - The ids in batting order.
 * @param id - The id to move.
 * @param index - The position to move it to, clamped to the list.
 * @returns A new list, or the same order when the id is absent.
 */
export function moveInOrder(
  order: readonly string[],
  id: string,
  index: number,
): string[] {
  const from = order.indexOf(id);
  if (from < 0) {
    return [...order];
  }
  const next = order.filter((item) => item !== id);
  const to = Math.max(0, Math.min(next.length, index));
  next.splice(to, 0, id);
  return next;
}

/** A tile's centre, for finding the drop target under a pointer. */
export type TileCentre = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
};

/**
 * Finds the tile whose centre is nearest a point. The drag uses it to pick the
 * slot a dragged player would take.
 *
 * @param centres - The tiles other than the one being dragged.
 * @param x - Pointer x in viewport pixels.
 * @param y - Pointer y in viewport pixels.
 * @returns The nearest tile's id, or null when there are no other tiles.
 */
export function nearestTile(
  centres: readonly TileCentre[],
  x: number,
  y: number,
): string | null {
  let best: string | null = null;
  let distance = Number.POSITIVE_INFINITY;
  for (const centre of centres) {
    const gap = (centre.x - x) ** 2 + (centre.y - y) ** 2;
    if (gap < distance) {
      distance = gap;
      best = centre.id;
    }
  }
  return best;
}
