/**
 * One fielder on the ground. Coordinates run from -1 to 1 across the ground,
 * from its centre: `create` is the attacking field the create form shows, and
 * `join` is the spread field the join form shows.
 */
type FielderSpot = {
  readonly create: readonly [x: number, y: number];
  readonly join: readonly [x: number, y: number];
  /** The keeper and the bowler, picked out in lime. */
  readonly lead?: true;
};

/**
 * The eleven fielders. The attacking field has three slips and a gully round
 * the bat. The spread field puts everyone back on the rope. The keeper and
 * bowler stay where they are.
 */
export const FIELDERS: readonly FielderSpot[] = [
  { create: [0, -0.33], join: [0, -0.33], lead: true },
  { create: [0.09, -0.34], join: [0.1, -0.34] },
  { create: [0.16, -0.31], join: [0.62, -0.62] },
  { create: [0.23, -0.27], join: [0.82, -0.08] },
  { create: [0.33, -0.16], join: [0.7, 0.42] },
  { create: [-0.12, -0.2], join: [-0.82, -0.18] },
  { create: [0.13, -0.11], join: [0.3, 0.84] },
  { create: [0.24, 0.38], join: [-0.3, 0.84] },
  { create: [-0.24, 0.38], join: [-0.74, 0.34] },
  { create: [-0.6, -0.62], join: [-0.56, -0.68] },
  { create: [0.04, 0.3], join: [0.04, 0.3], lead: true },
];

/**
 * The order each floodlight's twelve bulbs light in, read across its two rows
 * of six: every other bulb first, then the gaps, so a bank flickers on rather
 * than wiping left to right.
 */
export const BULB_ORDER = [0, 2, 4, 6, 8, 10, 1, 3, 5, 7, 9, 11] as const;

/** When each bank starts lighting, in ms after load. The right bank follows the left. */
export const LAMP_DELAY_MS = { left: 400, right: 750 } as const;

/** The gap between bulbs lighting, in ms. */
export const BULB_STEP_MS = 65;

/** The gap between bulbs in the success flare, in ms. */
export const FLARE_STEP_MS = 30;

/** The gap between fielders moving when the field changes, in ms. */
export const FIELDER_STEP_MS = 45;

/** When the first fielder appears, in ms after load, and the gap to the next. */
export const FIELDER_ENTRY_MS = { start: 600, step: 60 } as const;
