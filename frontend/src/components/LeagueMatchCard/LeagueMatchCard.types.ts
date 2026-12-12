import type { ManOfTheMatch } from "../../shared/types/awards.types";
import type { Fixture } from "../../shared/types/league.types";
import type { Owner } from "../../shared/types/lobby.types";

/** Props for {@link LeagueMatchCard}. */
export type LeagueMatchCardProps = {
  /** The match. Its result is read only when `status` is `done`. */
  readonly fixture: Fixture;
  /** The match's place in the league, counted from 1. */
  readonly matchNumber: number;
  /** How many matches the league has, for "Match 24 of 70". */
  readonly leagueLength: number;
  /**
   * `live` shows the two teams and the match number and nothing else. `done` shows the result,
   * both scores and the Man of the Match.
   */
  readonly status: "live" | "done";
  /** The lobby's owners, so the card can say which side an owner plays for. */
  readonly owners: readonly Owner[];
  /** The guest looking at the card, who is called "You". */
  readonly viewerId: string;
  /** The Man of the Match, once the match is done. */
  readonly manOfTheMatch: ManOfTheMatch | null;
  /** True while a substitution holds the sim, so a live card says it is paused. */
  readonly paused?: boolean;
  /** True for a card that has just joined the feed, so it slides in. */
  readonly fresh?: boolean;
};
