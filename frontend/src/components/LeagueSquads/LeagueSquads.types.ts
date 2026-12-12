import type { Lobby } from "../../shared/types/lobby.types";

/** Props for {@link LeagueSquads}. */
export type LeagueSquadsProps = {
  /** The lobby whose squads to read. */
  readonly code: string;
  /** The lobby, for its owners and substitutions. */
  readonly lobby: Lobby;
  /** The guest looking, who is called "you". */
  readonly guestId: string;
  /**
   * How many league matches the viewer has been shown. Each XI is rebuilt as it stood after this
   * many matches, so pass `Infinity` once the league is over.
   */
  readonly point: number;
};
