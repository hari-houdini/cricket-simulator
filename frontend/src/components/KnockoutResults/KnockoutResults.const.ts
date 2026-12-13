/** How each place is named, and how that franchise's season ended. */
export const KNOCKOUT_PLACES = [
  { key: "champion", rank: 1, place: "Winner", how: "Won the Final" },
  { key: "runnerUp", rank: 2, place: "Runner-up", how: "Lost the Final" },
  { key: "third", rank: 3, place: "Third", how: "Lost Qualifier 2" },
  { key: "fourth", rank: 4, place: "Fourth", how: "Lost the Eliminator" },
] as const;
