import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import {
  PLAYER_CATEGORY_LABELS,
  PLAYER_ROLE_LABELS,
} from "../../shared/const/player.const";
import { base } from "../../shared/const/stage-base.styles";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Auction, Lot } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";
import { LOWEST_BASE_LAKHS } from "../../shared/utils/auction-room";
import type { BidPanel, LotClock } from "../../shared/utils/auction-stage";
import { formatLakhs } from "../../shared/utils/format-money";
import { franchiseAbbreviation } from "../../shared/utils/franchise-label";
import {
  describeSquadLock,
  shortSquadLock,
} from "../../shared/utils/squad-composition";
import { teamStyle } from "../../shared/utils/team-style";
import type { OpenStageTarget } from "./auction-stage.types";
import { styles } from "./LotParts.styles";
import { CheckIcon, LockIcon, OutIcon, WalletIcon } from "./StageIcons";

/** The props for {@link LotIdentity}. */
type LotIdentityProps = {
  /** The lot. */
  readonly lot: Lot;
  /** A larger name, for a lot that is the page's centrepiece. */
  readonly large?: boolean;
  /** Centre the name and tags. */
  readonly center?: boolean;
  /** The heading's id, so a landmark can name itself by it. */
  readonly headingId: string;
};

/**
 * Who is on the block: the name as a heading, then role, category and, when it applies, overseas.
 *
 * @param props - The lot and how large to draw it.
 * @returns The identity block.
 */
export function LotIdentity({
  lot,
  large = false,
  center = false,
  headingId,
}: LotIdentityProps) {
  const player = lot.player;
  return (
    <div {...stylex.props(styles.identity)}>
      <h2
        id={headingId}
        {...stylex.props(
          styles.name,
          large && styles.nameXl,
          center && styles.nameCenter,
        )}
      >
        {player.name}
      </h2>
      <ul
        aria-label="About this player"
        {...stylex.props(styles.tags, center && styles.tagsCenter)}
      >
        <li {...stylex.props(styles.pill, styles.pillTeam)}>
          {PLAYER_ROLE_LABELS[player.role]}
        </li>
        <li {...stylex.props(styles.pill)}>
          {PLAYER_CATEGORY_LABELS[player.category]}
        </li>
        {player.overseas ? (
          <li {...stylex.props(styles.pill)}>Overseas</li>
        ) : null}
      </ul>
    </div>
  );
}

/** The props for {@link LotFigures}. */
type LotFiguresProps = {
  /** The lot. */
  readonly lot: Lot;
  /** The lobby's owners, to colour the high bid by its holder. */
  readonly owners: readonly Owner[];
  /** The viewer. */
  readonly guestId: string;
  /** Stack the two figures and centre them. */
  readonly stack?: boolean;
  /** Draw the current bid larger. */
  readonly big?: boolean;
};

/**
 * The base price and the current bid with who holds it. The bid wears its holder's team colour
 * and pops when it changes: a new amount remounts the node, which replays the keyframes.
 *
 * @param props - The lot, the owners and the viewer.
 * @returns The figures.
 */
export function LotFigures({
  lot,
  owners,
  guestId,
  stack = false,
  big = false,
}: LotFiguresProps) {
  const high = lot.highBid;
  const holder = high
    ? (owners.find((owner) => owner.guestId === high.guestId)?.franchiseId ??
      null)
    : null;
  return (
    <dl {...stylex.props(styles.figures, stack && styles.figuresStack)}>
      <div {...stylex.props(styles.figure)}>
        <dt {...stylex.props(styles.figureLabel)}>Base price</dt>
        <dd {...stylex.props(styles.figureValue)}>
          {formatLakhs(lot.player.basePrice)}
        </dd>
      </div>
      <div
        {...stylex.props(styles.figure)}
        style={high ? teamStyle(holder) : undefined}
      >
        <dt {...stylex.props(styles.figureLabel)}>Current bid</dt>
        <dd
          key={high?.amountLakhs ?? 0}
          {...stylex.props(
            styles.figureValue,
            big && high && styles.figureBig,
            high ? styles.bid : styles.bidEmpty,
            high && styles.bumped,
          )}
        >
          {high ? formatLakhs(high.amountLakhs) : "No bids yet"}
        </dd>
        <dd {...stylex.props(styles.holder)}>
          {high ? (
            <>
              {holder ? (
                <span {...stylex.props(base.badge)}>
                  {franchiseAbbreviation(holder)}
                </span>
              ) : null}
              <span>
                Held by {high.displayName}
                {high.guestId === guestId ? " (you)" : ""}
              </span>
            </>
          ) : (
            `Opens at ${formatLakhs(lot.player.basePrice)}`
          )}
        </dd>
      </div>
    </dl>
  );
}

/** The props for {@link LotTimer}. */
type LotTimerProps = {
  /** The lot's clock. */
  readonly clock: LotClock;
  /** A bar with the seconds beside it, or large digits alone. */
  readonly form: "bar" | "digits";
};

/**
 * The countdown. It is a `timer` role so a screen reader can find it, but it is not live: the
 * page announces the last five seconds once, in its own region, instead of every tick. From the
 * last two seconds it says "Closing" in words, so red is never the only signal.
 *
 * @param props - The clock and the form.
 * @returns The timer.
 */
export function LotTimer({ clock, form }: LotTimerProps) {
  const word = clock.urgent ? "Closing" : "Time left";
  const seconds = (
    <>
      {clock.seconds}
      <span {...stylex.props(visuallyHidden.hidden)}> seconds left</span>
    </>
  );
  if (form === "digits") {
    return (
      <div
        role="timer"
        aria-label="Time left on this lot"
        {...stylex.props(styles.digits)}
      >
        <span
          {...stylex.props(
            styles.digitsNum,
            clock.urgent && styles.secondsUrgent,
          )}
        >
          {seconds}
        </span>
        <span {...stylex.props(styles.word, clock.urgent && styles.wordUrgent)}>
          {word}
        </span>
      </div>
    );
  }
  return (
    <div
      role="timer"
      aria-label="Time left on this lot"
      {...stylex.props(styles.timer)}
    >
      <span
        {...stylex.props(styles.seconds, clock.urgent && styles.secondsUrgent)}
      >
        {seconds}
      </span>
      <span aria-hidden="true" {...stylex.props(styles.track)}>
        <span
          style={{ "--fill": String(clock.fill) } as CSSProperties}
          {...stylex.props(styles.fill, clock.urgent && styles.fillUrgent)}
        />
      </span>
      <span {...stylex.props(styles.word, clock.urgent && styles.wordUrgent)}>
        {word}
      </span>
    </div>
  );
}

/** The props for {@link LotAction}. */
type LotActionProps = {
  /** The lot. */
  readonly lot: Lot;
  /** What the bid area shows the viewer. */
  readonly panel: BidPanel;
  /** True while a bid is in flight. */
  readonly pending: boolean;
  /** Places a bid at the lot's minimum next amount. */
  readonly onBid: (amountLakhs: number) => void;
  /** Opens the squad rules from a locked lot. */
  readonly onOpenRules?: (opener: HTMLElement) => void;
  /** A pill-shaped button that is as wide as its words, for a dock or a dial. */
  readonly pill?: boolean;
  /** Keep the explanations to a line, for a dock. */
  readonly compact?: boolean;
  /** The viewer's squad, which the lock explanation counts against. */
  readonly squad: readonly Player[];
  /** Ties the note to the button for assistive tech. Must be unique on the page. */
  readonly noteId: string;
};

/**
 * Everything the viewer can do about the lot, or the reason they cannot. The button uses
 * `aria-disabled`, not `disabled`, so it keeps keyboard focus and a screen reader still reads
 * why it is off. When no button can help, a panel takes its place and says why in words: the
 * squad rules lock the player, the purse is short, or the viewer is out of the auction.
 *
 * @param props - The lot, the viewer's view of it and the handlers.
 * @returns The bid area.
 */
export function LotAction({
  lot,
  panel,
  pending,
  onBid,
  onOpenRules,
  pill = false,
  compact = false,
  squad,
  noteId,
}: LotActionProps) {
  const next = formatLakhs(lot.minimumBidLakhs);
  const purse =
    panel.purseLakhs === null ? null : formatLakhs(panel.purseLakhs);

  if (panel.kind === "spectator") {
    return (
      <p id={noteId} {...stylex.props(styles.note, styles.noteCenter)}>
        You are watching. Own a franchise in this lobby to bid.
      </p>
    );
  }

  if (panel.kind === "squad-full" || panel.kind === "purse-spent") {
    return (
      <output id={noteId} {...stylex.props(styles.callout)}>
        <span {...stylex.props(styles.calloutIcon, styles.calloutOut)}>
          <OutIcon />
        </span>
        <span {...stylex.props(styles.calloutBody)}>
          <strong {...stylex.props(styles.calloutTitle)}>
            You are out of this auction
          </strong>
          <span {...stylex.props(styles.note)}>
            {panel.kind === "squad-full"
              ? `Your squad is full, ${SQUAD_SIZE} of ${SQUAD_SIZE}.`
              : `Your purse is spent. You have ${purse ?? "nothing"} and the lowest base price is ${formatLakhs(LOWEST_BASE_LAKHS)}.`}
            {compact
              ? ""
              : " You can keep watching, and the bid log and every squad stay open."}
          </span>
        </span>
      </output>
    );
  }

  if (panel.kind === "cant-afford") {
    return (
      <output id={noteId} {...stylex.props(styles.callout)}>
        <span {...stylex.props(styles.calloutIcon, styles.calloutWarn)}>
          <WalletIcon />
        </span>
        <span {...stylex.props(styles.calloutBody)}>
          <strong {...stylex.props(styles.calloutTitle)}>
            Not enough purse for this bid
          </strong>
          <dl {...stylex.props(styles.sums)}>
            <div {...stylex.props(styles.sum)}>
              <dt {...stylex.props(styles.sumKey)}>Next bid</dt>
              <dd {...stylex.props(styles.sumValue)}>{next}</dd>
            </div>
            <div {...stylex.props(styles.sum)}>
              <dt {...stylex.props(styles.sumKey)}>You have</dt>
              <dd {...stylex.props(styles.sumValue)}>{purse}</dd>
            </div>
            <div {...stylex.props(styles.sum)}>
              <dt {...stylex.props(styles.sumKey)}>Short by</dt>
              <dd {...stylex.props(styles.sumValue, styles.sumShort)}>
                {formatLakhs(panel.shortfallLakhs)}
              </dd>
            </div>
          </dl>
          {compact ? null : (
            <span {...stylex.props(styles.note)}>
              You stay in the auction. Cheaper players may still fit your purse.
            </span>
          )}
        </span>
      </output>
    );
  }

  if (panel.kind === "locked" && panel.lock !== null) {
    return (
      <div {...stylex.props(styles.act)}>
        <div id={noteId} {...stylex.props(styles.callout)}>
          <span {...stylex.props(styles.calloutIcon, styles.calloutLock)}>
            <LockIcon />
          </span>
          <span {...stylex.props(styles.calloutBody)}>
            <strong {...stylex.props(styles.calloutTitle)}>
              Locked for you · {shortSquadLock(panel.lock)}
            </strong>
            <span {...stylex.props(styles.note)}>
              {describeSquadLock(panel.lock, squad)}{" "}
              {onOpenRules && !compact ? (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(event) => onOpenRules(event.currentTarget)}
                  {...stylex.props(base.ring, styles.link)}
                >
                  See the squad rules
                </button>
              ) : null}
            </span>
          </span>
        </div>
      </div>
    );
  }

  const leading = panel.kind === "leading";
  const off = pending || panel.kind !== "ready";
  const label = leading
    ? `You lead at ${formatLakhs(lot.highBid?.amountLakhs ?? lot.minimumBidLakhs)}`
    : panel.kind === "closed"
      ? "Hammer is falling"
      : `Bid ${next}`;
  const note = leading
    ? "Wait for the hammer, or for a rival to bid."
    : panel.kind === "closed"
      ? "The timer has run out. The result follows in a moment."
      : lot.highBid
        ? `Beats ${lot.highBid.displayName}’s ${formatLakhs(lot.highBid.amountLakhs)}.`
        : "Opens the bidding at the base price.";
  return (
    <div {...stylex.props(styles.act)}>
      <button
        type="button"
        aria-disabled={off}
        aria-busy={pending}
        aria-describedby={noteId}
        onClick={() => {
          if (!off) {
            onBid(lot.minimumBidLakhs);
          }
        }}
        {...stylex.props(
          base.press,
          base.ring,
          styles.button,
          pill && styles.buttonPill,
          pill && styles.buttonAuto,
          off && styles.buttonOff,
          leading && styles.buttonLeading,
        )}
      >
        {off ? null : (
          <span aria-hidden="true" {...stylex.props(styles.sheen)} />
        )}
        {label}
      </button>
      <p id={noteId} {...stylex.props(styles.note, pill && styles.noteCenter)}>
        {note}
      </p>
    </div>
  );
}

/** The props for {@link DoneCard}. */
type DoneCardProps = {
  /** The finished auction. */
  readonly auction: Auction;
  /** The viewer. */
  readonly guestId: string;
  /** Opens a drawer. */
  readonly onOpen: OpenStageTarget;
  /** The heading's id. */
  readonly headingId: string;
};

/**
 * The card that replaces the lot once every player is settled: the totals, the viewer's own
 * squad and purse, and buttons to review who bought whom.
 *
 * @param props - The auction, the viewer and the opener.
 * @returns The completion card.
 */
export function DoneCard({
  auction,
  guestId,
  onOpen,
  headingId,
}: DoneCardProps) {
  const mine = auction.purses.find((purse) => purse.guestId === guestId);
  return (
    <div {...stylex.props(styles.done)}>
      <span aria-hidden="true" {...stylex.props(styles.doneMark)}>
        <CheckIcon size={36} />
      </span>
      <h2 id={headingId} {...stylex.props(styles.doneTitle)}>
        The auction is over
      </h2>
      <p {...stylex.props(styles.note)}>
        {auction.sold.length} players sold and {auction.unsold.length} unsold.
        {mine
          ? ` You finish with ${mine.squad.length} of ${SQUAD_SIZE} players and ${formatLakhs(mine.purseLakhs)} in your purse.`
          : ""}{" "}
        Every squad and purse is final. The league starts once the squads are
        set.
      </p>
      <div {...stylex.props(styles.doneActions)}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => onOpen({ kind: "sold" }, event.currentTarget)}
          {...stylex.props(base.press, base.ring, styles.ghost)}
        >
          Review sold players
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => onOpen({ kind: "unsold" }, event.currentTarget)}
          {...stylex.props(base.press, base.ring, styles.ghost)}
        >
          Unsold pool
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => onOpen({ kind: "log" }, event.currentTarget)}
          {...stylex.props(base.press, base.ring, styles.ghost)}
        >
          Bid log
        </button>
      </div>
    </div>
  );
}
