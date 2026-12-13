import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { base } from "../../shared/const/stage-base.styles";
import type { Auction } from "../../shared/types/auction.types";
import { auctionTally } from "../../shared/utils/auction-stage";
import type { OpenStageTarget, StageTarget } from "./auction-stage.types";
import { styles } from "./StatusCounts.styles";

/** How the three counts are drawn. */
export type StatusForm = "tiles" | "stack" | "bar" | "strip";

/** The props for {@link StatusCounts}. */
type StatusCountsProps = {
  /** The auction as last read. */
  readonly auction: Auction;
  /** What the open drawer shows. */
  readonly active: StageTarget | null;
  /** Opens a drawer. */
  readonly onOpen: OpenStageTarget;
  /** Which form to draw. */
  readonly form: StatusForm;
};

/** The three scorecards, in the order they read: what is done, what is parked, what is to come. */
const CARDS = [
  { kind: "sold", label: "Sold", field: "sold" },
  { kind: "unsold", label: "Unsold", field: "unsold" },
  { kind: "left", label: "Left", field: "left" },
] as const;

/**
 * Where the auction stands: players sold, unsold and still to come. Each count is a button that
 * opens a drawer listing those players with their prices. They are real buttons with
 * `aria-expanded`, and the count comes before the label so a screen reader hears "12 Sold".
 *
 * @param props - The auction, the open drawer, the opener and the form.
 * @returns The status counts.
 */
export function StatusCounts({
  auction,
  active,
  onOpen,
  form,
}: StatusCountsProps) {
  const tally = auctionTally(auction);

  /**
   * One count as a button, whose look follows the form.
   *
   * @param card - Which card.
   * @param index - Its place, for the stagger.
   * @param buttonProps - The style props for the button.
   * @param children - What the button holds.
   * @returns The list item.
   */
  const button = (
    card: (typeof CARDS)[number],
    index: number,
    buttonProps: ReturnType<typeof stylex.props>,
    children: ReactNode,
  ) => (
    <li
      key={card.kind}
      {...stylex.props(styles.item, styles.enter, styles.delay(index))}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={active?.kind === card.kind}
        onClick={(event) => onOpen({ kind: card.kind }, event.currentTarget)}
        {...buttonProps}
      >
        {children}
      </button>
    </li>
  );

  if (form === "tiles" || form === "stack") {
    const stack = form === "stack";
    return (
      <ul
        aria-label="Auction progress"
        {...stylex.props(styles.list, stack && styles.listStack)}
      >
        {CARDS.map((card, index) =>
          button(
            card,
            index,
            stylex.props(
              base.raisedSm,
              base.press,
              base.ring,
              styles.tile,
              stack && styles.tileStack,
              active?.kind === card.kind && styles.tileOpen,
            ),
            <>
              <span {...stylex.props(styles.count)}>{tally[card.field]}</span>
              <span {...stylex.props(styles.label)}>
                <span
                  aria-hidden="true"
                  {...stylex.props(
                    styles.dot,
                    card.kind === "unsold" && styles.dotUnsold,
                    card.kind === "left" && styles.dotLeft,
                  )}
                />
                {card.label}
              </span>
            </>,
          ),
        )}
      </ul>
    );
  }

  if (form === "bar") {
    const parts = [
      { key: "sold", count: tally.sold, style: styles.segSold },
      { key: "unsold", count: tally.unsold, style: styles.segUnsold },
      { key: "block", count: tally.onBlock, style: styles.segBlock },
      { key: "left", count: tally.left, style: styles.segLeft },
    ].filter((part) => part.count > 0);
    return (
      <div {...stylex.props(styles.barWrap)}>
        <div aria-hidden="true" {...stylex.props(styles.bar)}>
          {parts.map((part) => (
            <span
              key={part.key}
              style={{ flexGrow: part.count, flexBasis: 0 }}
              {...stylex.props(styles.seg, part.style)}
            />
          ))}
        </div>
        <ul aria-label="Auction progress" {...stylex.props(styles.legend)}>
          {CARDS.map((card, index) =>
            button(
              card,
              index,
              stylex.props(
                base.press,
                base.ring,
                styles.pill,
                active?.kind === card.kind && styles.pillOpen,
              ),
              <>
                <span {...stylex.props(styles.pillCount)}>
                  {tally[card.field]}
                </span>
                <span {...stylex.props(styles.label)}>
                  <span
                    aria-hidden="true"
                    {...stylex.props(
                      styles.dot,
                      card.kind === "unsold" && styles.dotUnsold,
                      card.kind === "left" && styles.dotLeft,
                    )}
                  />
                  {card.label}
                </span>
              </>,
            ),
          )}
        </ul>
      </div>
    );
  }

  return (
    <ul
      aria-label="Auction progress"
      {...stylex.props(base.glass, styles.strip)}
    >
      {CARDS.map((card, index) =>
        button(
          card,
          index,
          stylex.props(
            base.press,
            base.ring,
            styles.cell,
            index > 0 && styles.cellRule,
            active?.kind === card.kind && styles.cellOpen,
          ),
          <>
            <span {...stylex.props(styles.pillCount)}>{tally[card.field]}</span>
            <span {...stylex.props(styles.label)}>{card.label}</span>
          </>,
        ),
      )}
    </ul>
  );
}
