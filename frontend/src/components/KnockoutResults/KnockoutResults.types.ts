/** The four franchises the knockout places, by franchise id. */
export type KnockoutPlaces = {
  /** The franchise that won the Final. */
  readonly champion: string;
  /** The franchise that lost the Final. */
  readonly runnerUp: string;
  /** The franchise that lost Qualifier 2. */
  readonly third: string;
  /** The franchise that lost the Eliminator. */
  readonly fourth: string;
};
