import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";

/** What an open drawer shows. One drawer is open at a time. */
export type StageTarget =
  | { readonly kind: "log" }
  | { readonly kind: "sold" }
  | { readonly kind: "unsold" }
  | { readonly kind: "left" }
  | { readonly kind: "owner"; readonly guestId: string };

/** Opens a drawer, handing over the control pressed so focus can return to it on close. */
export type OpenStageTarget = (
  target: StageTarget,
  opener: HTMLElement,
) => void;

/** Everything a variation needs to draw the auction. The stage hands the same bundle to each. */
export type StageViewProps = {
  /** The lobby's name. */
  readonly lobbyName: string;
  /** Whether to render the name as the page's `h1`. */
  readonly showHeading: boolean;
  /** The lobby's owners, for franchises and the admin. */
  readonly owners: readonly Owner[];
  /** The auction as last read. */
  readonly auction: Auction;
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** The clock, so the countdown moves between reads. */
  readonly now: number;
  /** True while a bid is in flight. */
  readonly pending: boolean;
  /** Places a bid at the lot's minimum next amount. */
  readonly onBid: (amountLakhs: number) => void;
  /** Opens the squad rules from a locked lot. */
  readonly onOpenRules?: (opener: HTMLElement) => void;
  /** What the open drawer shows, so its control can say it is open. */
  readonly active: StageTarget | null;
  /** Opens a drawer. */
  readonly onOpen: OpenStageTarget;
  /** The franchise whose colour the lot wears: the leader's, or else the viewer's. */
  readonly accentFranchiseId: string | null;
};

/** The players still to come, or `null` while they load. */
export type Upcoming = readonly Player[] | null;
