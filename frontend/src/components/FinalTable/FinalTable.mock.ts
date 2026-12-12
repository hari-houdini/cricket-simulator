import type { Standing } from "../../shared/types/league.types";

/**
 * A finished league table, best first, for stories and tests. Mumbai (third), Royal Challengers
 * (second), Chennai (sixth) and Kolkata (eighth) are the lobby's owners in the stories.
 */
export const finalStandings: readonly Standing[] = [
  ["srh", 10, 4, 20, 0.824],
  ["rcb", 9, 5, 18, 0.441],
  ["mi", 9, 5, 18, 0.312],
  ["gt", 8, 6, 16, 0.121],
  ["rr", 7, 7, 14, 0.2],
  ["csk", 7, 7, 14, -0.053],
  ["dc", 6, 8, 12, -0.183],
  ["kkr", 5, 9, 10, -0.274],
  ["lsg", 5, 9, 10, -0.412],
  ["pbks", 4, 10, 8, -0.905],
].map(([franchiseId, won, lost, points, netRunRate]) => ({
  franchiseId: String(franchiseId),
  played: 14,
  won: Number(won),
  tied: 0,
  lost: Number(lost),
  points: Number(points),
  runsFor: 2200,
  runsAgainst: 2200,
  netRunRate: Number(netRunRate),
}));
