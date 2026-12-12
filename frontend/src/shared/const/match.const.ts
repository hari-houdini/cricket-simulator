/** The lowest and highest totals a simulated innings can produce. */
export const MIN_INNINGS_RUNS = 60;
export const MAX_INNINGS_RUNS = 230;

/** The total an evenly matched innings is centred on. */
export const BASE_INNINGS_RUNS = 120;

/** Runs added per point of batting strength over the opposing bowling strength. */
export const RUNS_PER_STRENGTH_POINT = 0.5;

/** Half-width of the random swing around the centre, in runs. */
export const INNINGS_NOISE_RUNS = 20;

/** Wickets lost in an innings: the fewest and the most. */
export const MIN_WICKETS = 4;
export const MAX_WICKETS = 10;

/** Legal deliveries in a full innings: twenty overs of six. */
export const MAX_INNINGS_BALLS = 120;

/** The fewest legal deliveries a mock innings can last when it ends early. */
export const MIN_EARLY_INNINGS_BALLS = 60;
