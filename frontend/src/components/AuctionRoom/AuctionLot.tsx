import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import { BID_TIMER_MS } from "../../shared/const/auction.const";
import {
  PLAYER_CATEGORY_LABELS,
  PLAYER_ROLE_LABELS,
} from "../../shared/const/player.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Auction } from "../../shared/types/auction.types";
import { isOut, ownerStatus } from "../../shared/utils/auction-room";
import { bidBlockReason, timeLeftMs } from "../../shared/utils/auction-rules";
import { describeBidBlock } from "../../shared/utils/describe-api-error";
import { formatLakhs } from "../../shared/utils/format-money";
import {
  describeSquadLock,
  shortSquadLock,
  squadLock,
} from "../../shared/utils/squad-composition";
import { styles } from "./AuctionLot.styles";

/** The last seconds of a lot, when the timer turns urgent and says so in words. */
const URGENT_SECONDS = 2;

/** The props for {@link AuctionLot}. */
type AuctionLotProps = {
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
  /** Opens the squad rules from the lock explanation, which gets focus back on close. */
  readonly onOpenRules?: (opener: HTMLElement) => void;
};

/**
 * The player on the block: name, role and category, the base price, the high
 * bid and who holds it, the timer, and the one bid action.
 *
 * The bid button uses `aria-disabled`, not `disabled`, so it keeps focus when
 * it is off and a screen reader still reads why. The timer is a bar plus the
 * seconds, and from the last two seconds it also says "Closing" in words. The
 * bar scales with `transform`. An owner who is out sees why, in place of the button.
 *
 * @param props - The auction, the viewer, the clock, the pending flag and the bid handler.
 * @returns The lot card, or `null` when no lot is open.
 */
export function AuctionLot({
  auction,
  guestId,
  now,
  pending,
  onBid,
  onOpenRules,
}: AuctionLotProps) {
  const lot = auction.lot;
  if (lot === null) {
    return null;
  }
  const purse = auction.purses.find((item) => item.guestId === guestId);
  const status = purse ? ownerStatus(auction, purse) : null;
  const blockReason = bidBlockReason(
    auction,
    guestId,
    lot.minimumBidLakhs,
    now,
  );
  const timeLeft = timeLeftMs(lot.endsAt, now);
  const seconds = Math.ceil(timeLeft / 1000);
  const urgent = seconds <= URGENT_SECONDS;
  const fill = Math.min(1, Math.max(0, timeLeft / BID_TIMER_MS));
  const leading = blockReason === "already-high-bidder";
  const off = pending || blockReason !== null;
  const player = lot.player;
  const lock =
    blockReason === "squad-rule" && purse
      ? squadLock(purse.squad, player)
      : null;

  let note: string;
  if (blockReason === "already-high-bidder") {
    note = "Wait for the hammer, or for a rival to bid.";
  } else if (lock !== null && purse) {
    note = describeSquadLock(lock, purse.squad);
  } else if (blockReason !== null) {
    note = describeBidBlock(blockReason);
  } else if (lot.highBid) {
    note = `Beats ${lot.highBid.displayName}’s ${formatLakhs(lot.highBid.amountLakhs)}.`;
  } else {
    note = "Opens the bidding at the base price.";
  }

  return (
    <section aria-labelledby="lot-heading" {...stylex.props(styles.card)}>
      <p {...stylex.props(styles.kicker)}>On the block</p>
      <div>
        <h2 id="lot-heading" {...stylex.props(styles.player)}>
          {player.name}
        </h2>
        <ul {...stylex.props(styles.pills)}>
          <li {...stylex.props(styles.pill)}>
            {PLAYER_ROLE_LABELS[player.role]}
          </li>
          <li
            {...stylex.props(
              styles.pill,
              player.category === "marquee" && styles.pillMarquee,
            )}
          >
            {PLAYER_CATEGORY_LABELS[player.category]}
          </li>
        </ul>
      </div>

      <dl {...stylex.props(styles.figures)}>
        <div {...stylex.props(styles.figure)}>
          <dt {...stylex.props(styles.figureLabel)}>Base price</dt>
          <dd {...stylex.props(styles.figureValue)}>
            {formatLakhs(player.basePrice)}
          </dd>
        </div>
        <div {...stylex.props(styles.figure)}>
          <dt {...stylex.props(styles.figureLabel)}>Current bid</dt>
          <dd
            // A new amount remounts the node, which replays the small pop.
            key={lot.highBid?.amountLakhs ?? 0}
            {...stylex.props(
              styles.figureValue,
              lot.highBid ? styles.figureLive : styles.figureEmpty,
              lot.highBid && styles.bumped,
            )}
          >
            {lot.highBid ? formatLakhs(lot.highBid.amountLakhs) : "No bids yet"}
          </dd>
          <dd {...stylex.props(styles.holder)}>
            {lot.highBid
              ? `Held by ${lot.highBid.displayName}${lot.highBid.guestId === guestId ? " (you)" : ""}`
              : `Opens at ${formatLakhs(player.basePrice)}`}
          </dd>
        </div>
      </dl>

      <div
        role="timer"
        aria-label="Time left on this lot"
        {...stylex.props(styles.timer)}
      >
        <span {...stylex.props(styles.seconds, urgent && styles.secondsUrgent)}>
          {seconds}
          <span {...stylex.props(visuallyHidden.hidden)}> seconds left</span>
        </span>
        <span aria-hidden="true" {...stylex.props(styles.track)}>
          <span
            style={{ "--fill": String(fill) } as CSSProperties}
            {...stylex.props(styles.fill, urgent && styles.fillUrgent)}
          />
        </span>
        <span
          {...stylex.props(styles.timerWord, urgent && styles.timerWordUrgent)}
        >
          {urgent ? "Closing" : "Time left"}
        </span>
      </div>

      {purse === undefined ? (
        <p {...stylex.props(styles.note)}>Join the lobby to bid on players.</p>
      ) : status !== null && isOut(status) ? (
        <div {...stylex.props(styles.out)}>
          <p {...stylex.props(styles.outTitle)}>You are out of this auction</p>
          <p {...stylex.props(styles.outText)}>
            {status === "squad-full"
              ? "Your squad is full, 15 of 15."
              : `Your purse is spent. You have ${formatLakhs(purse.purseLakhs)} and the lowest base price is ${formatLakhs(30)}.`}{" "}
            You can keep watching, and the bid log and the scoreboard stay open.
          </p>
        </div>
      ) : (
        <div {...stylex.props(styles.act)}>
          <button
            type="button"
            aria-disabled={off}
            aria-describedby="bid-note"
            onClick={() => {
              if (!off) {
                onBid(lot.minimumBidLakhs);
              }
            }}
            {...stylex.props(
              styles.bid,
              off && styles.bidOff,
              lock !== null && styles.bidLocked,
              leading && styles.bidLeading,
            )}
          >
            {lock !== null ? (
              <>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="9"
                    rx="2.2"
                    fill="currentColor"
                  />
                  <path
                    d="M8 11V8a4 4 0 0 1 8 0v3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Locked · {shortSquadLock(lock)}</span>
              </>
            ) : leading && lot.highBid ? (
              `You lead at ${formatLakhs(lot.highBid.amountLakhs)}`
            ) : (
              `Bid ${formatLakhs(lot.minimumBidLakhs)}`
            )}
          </button>
          {lock !== null ? (
            <p id="bid-note" {...stylex.props(styles.why)}>
              <strong {...stylex.props(styles.whyStrong)}>
                Locked for you.
              </strong>{" "}
              {note}{" "}
              {onOpenRules ? (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(event) => onOpenRules(event.currentTarget)}
                  {...stylex.props(styles.link)}
                >
                  See the squad rules
                </button>
              ) : null}
            </p>
          ) : (
            <p
              id="bid-note"
              {...stylex.props(
                styles.note,
                blockReason === "over-purse" && styles.noteWarn,
              )}
            >
              {note}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * The card shown once every lot is settled.
 *
 * @param props.auction - The finished auction.
 * @returns The completion card.
 */
export function AuctionDone({ auction }: { readonly auction: Auction }) {
  return (
    <section aria-labelledby="done-heading" {...stylex.props(styles.card)}>
      <p {...stylex.props(styles.kicker)}>Auction complete</p>
      <h2 id="done-heading" {...stylex.props(styles.player)}>
        The auction is over
      </h2>
      <p {...stylex.props(styles.doneText)}>
        {auction.sold.length} sold and {auction.unsold.length} unsold. Every
        squad and purse is final. The league starts once the squads are set.
      </p>
    </section>
  );
}
