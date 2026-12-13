import * as stylex from "@stylexjs/stylex";
import { base } from "../../shared/const/stage-base.styles";
import type { Auction } from "../../shared/types/auction.types";
import { auctionTally } from "../../shared/utils/auction-stage";
import type { OpenStageTarget, StageTarget } from "./auction-stage.types";
import { styles } from "./StageChrome.styles";
import { LogIcon } from "./StageIcons";

/** The props for {@link StageTitle}. */
type StageTitleProps = {
  /** The lobby's name. */
  readonly lobbyName: string;
  /** Whether the name is the page's `h1`. When it is not, the page already has one. */
  readonly showHeading: boolean;
  /** The auction, for the live state and the lot count. */
  readonly auction: Auction;
  /** Centre the title. */
  readonly center?: boolean;
};

/**
 * The lobby's name, with whether the auction is live and which lot it is on.
 *
 * @param props - The name, the auction and the alignment.
 * @returns The title block.
 */
export function StageTitle({
  lobbyName,
  showHeading,
  auction,
  center = false,
}: StageTitleProps) {
  const tally = auctionTally(auction);
  const running = auction.status === "running" && auction.lot !== null;
  const Name = showHeading ? "h1" : "p";
  return (
    <div {...stylex.props(styles.title, center && styles.center)}>
      <Name {...stylex.props(styles.name)}>{lobbyName}</Name>
      <p {...stylex.props(styles.meta, center && styles.metaCenter)}>
        <span {...stylex.props(styles.live)}>
          <span
            aria-hidden="true"
            {...stylex.props(styles.dot, !running && styles.dotOff)}
          >
            {running ? <span {...stylex.props(styles.dotPing)} /> : null}
          </span>
          {running ? "Auction live" : "Auction complete"}
        </span>
        {running ? (
          <span {...stylex.props(base.num)}>
            Player {tally.sold + tally.unsold + 1} of {tally.total}
          </span>
        ) : null}
      </p>
    </div>
  );
}

/** The props for {@link ToolButton}. */
type ToolButtonProps = {
  /** Which drawer the button opens. */
  readonly kind: "log" | "unsold";
  /** The auction, for the unsold count. */
  readonly auction: Auction;
  /** What the open drawer shows. */
  readonly active: StageTarget | null;
  /** Opens a drawer. */
  readonly onOpen: OpenStageTarget;
  /** Fill the width of its container and centre the label. */
  readonly wide?: boolean;
};

/**
 * A button that opens the bid log or the unsold pool. Both stay out of the default view and
 * open on demand, in the drawer.
 *
 * @param props - Which drawer, the auction and the opener.
 * @returns The button.
 */
export function ToolButton({
  kind,
  auction,
  active,
  onOpen,
  wide = false,
}: ToolButtonProps) {
  const open = active?.kind === kind;
  const count = kind === "unsold" ? auction.unsold.length : auction.log.length;
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(event) => onOpen({ kind }, event.currentTarget)}
      {...stylex.props(
        base.press,
        base.ring,
        styles.tool,
        open && styles.toolOpen,
        wide && styles.toolWide,
      )}
    >
      <LogIcon size={18} />
      {kind === "log" ? "Bid log" : "Unsold pool"}
      <span {...stylex.props(styles.toolBadge, base.num)}>{count}</span>
    </button>
  );
}
