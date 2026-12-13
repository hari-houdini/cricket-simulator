/** A franchise's accent: the hex colour, and the same colour as an `r,g,b` triplet for tints. */
export type TeamAccent = {
  readonly hex: `#${string}`;
  readonly rgb: string;
};

/**
 * The accent each franchise wears on the league screen. These are lighter than the brand colours
 * in {@link TEAMS}, several of which are navy or maroon and would vanish on the dark ground. Each
 * is picked to read as the franchise and to stay apart from its neighbours. The accent is
 * decoration: the franchise and its owner are always named in words as well.
 */
export const TEAM_ACCENTS = {
  csk: { hex: "#f9cd05", rgb: "249,205,5" },
  mi: { hex: "#3fb3f0", rgb: "63,179,240" },
  rcb: { hex: "#ff5a5f", rgb: "255,90,95" },
  kkr: { hex: "#9b72e6", rgb: "155,114,230" },
  dc: { hex: "#5b7cff", rgb: "91,124,255" },
  srh: { hex: "#ff8a1f", rgb: "255,138,31" },
  rr: { hex: "#f26ab0", rgb: "242,106,176" },
  pbks: { hex: "#c3ccd9", rgb: "195,204,217" },
  gt: { hex: "#d9b45f", rgb: "217,180,95" },
  lsg: { hex: "#2ec4d6", rgb: "46,196,214" },
} as const satisfies Record<string, TeamAccent>;

/** The accent for an id that is not in the seed. It is a neutral grey that tints nothing. */
export const NEUTRAL_ACCENT: TeamAccent = { hex: "#4a515d", rgb: "74,81,93" };

/**
 * The accent the auction stage wears before anyone has bid: the lime of the primary button, so
 * the dial and the bid button read as the app's own until a franchise takes the lot. 10:1 or
 * better against the dark ink that sits on it.
 */
export const STAGE_DEFAULT_ACCENT: TeamAccent = {
  hex: "#d4e20d",
  rgb: "212,226,13",
};
