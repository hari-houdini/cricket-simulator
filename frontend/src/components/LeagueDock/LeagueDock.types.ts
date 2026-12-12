import type { Lobby } from "../../shared/types/lobby.types";
import type { ActivityLine } from "../../shared/utils/lobby-activity";

/** One line of the lobby's activity log, with a stable key. */
export type ActivityItem = ActivityLine & {
  /** A key that stays the same for the line's life. */
  readonly id: number;
  /** The guest the line is about, so its avatar can wear their franchise colour. */
  readonly guestId: string | null;
};

/** Props for {@link LeagueDock}. */
export type LeagueDockProps = {
  /** The lobby, for the owners, the votes, the pause and the substitutions. */
  readonly lobby: Lobby;
  /** The guest looking at the dock. */
  readonly guestId: string;
  /** True once this guest's substitution has been made, so the button says so. */
  readonly substitutionUsed: boolean;
  /** True once every league match has been played. */
  readonly leagueComplete: boolean;
  /** True while a call is under way. */
  readonly pending: boolean;
  /** The lobby's activity log, newest first. */
  readonly activity: readonly ActivityItem[];
  /** Votes to skip the league. A vote cannot be taken back. */
  readonly onVote: () => void;
  /** Opens, or reopens, this guest's substitution. */
  readonly onSub: () => void;
};
