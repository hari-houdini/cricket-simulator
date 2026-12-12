import type { Standing } from "../../shared/types/league.types";
import type { Owner } from "../../shared/types/lobby.types";

/** Props for {@link FinalTable}. */
export type FinalTableProps = {
  /** The league table, best first: one row for every franchise. */
  readonly standings: readonly Standing[];
  /** The lobby's owners, so a franchise an owner holds shows their name. */
  readonly owners: readonly Owner[];
  /** The guest looking, whose own row is outlined and called "you". */
  readonly viewerId: string;
};
