import type { Standing } from "../../shared/types/league.types";
import type { Owner } from "../../shared/types/lobby.types";
import type { KnockoutPlaces } from "../KnockoutResults/KnockoutResults.types";

/** The props for {@link LeagueEnded}. */
export type LeagueEndedProps = {
  /** The lobby's name, shown under the button. */
  readonly lobbyName: string;
  /** The lobby's code. */
  readonly code: string;
  /** The final league table, best first. Null while it is being read. */
  readonly standings: readonly Standing[] | null;
  /** The lobby's owners. */
  readonly owners: readonly Owner[];
  /** The guest looking. */
  readonly viewerId: string;
  /** Whether the viewer is the lobby admin, the only guest who can start the playoffs. */
  readonly isAdmin: boolean;
  /** The admin's name, shown to everyone else while they wait. */
  readonly adminName: string;
  /** Whether the admin's request is in flight. */
  readonly pending: boolean;
  /** Starts the playoffs for the whole lobby. Only the admin's button calls it. */
  readonly onProceed: () => void;
  /**
   * The knockout's four places, set when no owner's franchise reached the playoffs and the game
   * played them out. The screen then shows the results and a button to the awards ceremony.
   */
  readonly knockout?: KnockoutPlaces | null;
};
