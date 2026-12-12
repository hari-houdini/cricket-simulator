import {
  NEUTRAL_ACCENT,
  TEAM_ACCENTS,
  type TeamAccent,
} from "../const/team-accent.const";

/**
 * The accent colour of a franchise.
 *
 * @param franchiseId - The franchise id, such as `"csk"`.
 * @returns The franchise's accent, or a neutral grey for an id that is not in the seed.
 */
export function teamAccent(franchiseId: string | null): TeamAccent {
  if (franchiseId !== null && franchiseId in TEAM_ACCENTS) {
    return TEAM_ACCENTS[franchiseId as keyof typeof TEAM_ACCENTS];
  }
  return NEUTRAL_ACCENT;
}
