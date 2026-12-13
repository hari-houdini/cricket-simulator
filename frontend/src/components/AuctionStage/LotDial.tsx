import * as stylex from "@stylexjs/stylex";
import { stage } from "../../shared/const/auction-stage.stylex";
import {
  PLAYER_CATEGORY_LABELS,
  PLAYER_ROLE_LABELS,
} from "../../shared/const/player.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Owner } from "../../shared/types/lobby.types";
import type { LotView } from "../../shared/utils/auction-stage";
import { formatLakhs } from "../../shared/utils/format-money";
import { teamStyle } from "../../shared/utils/team-style";
import { dial } from "./LotDial.styles";
import { styles as lotStyles } from "./LotParts.styles";

/** How large the dial is drawn. `bare` and `compact` leave the name to the caller. */
export type DialSize = "hero" | "mid" | "bare" | "compact";

/** The props for {@link LotDial}. */
type LotDialProps = {
  /** The open lot, its clock and the viewer's bid panel. */
  readonly view: LotView;
  /** The lobby's owners, to colour the high bid by its holder. */
  readonly owners: readonly Owner[];
  /** The viewer. */
  readonly guestId: string;
  /** How large to draw it. */
  readonly size: DialSize;
  /** The id for the player's name, so the lot's landmark can be named by it. */
  readonly headingId: string;
};

/** How many lights ring the dial. */
const TICKS = 60;

/**
 * The lot as a dial. A raised bezel holds sixty lights in the leader's colour that go out as the
 * clock runs down (red in the last two seconds), a bead rides the edge of the lit ones, and a
 * slow sweep turns behind them. The sunken face holds what a bidder needs at a glance: the
 * player, the current bid, who holds it and the seconds left. Only `transform` and `opacity`
 * move, and every loop stops under reduced motion. The ring is decoration; the face is text, so
 * a screen reader gets the same facts.
 *
 * In the `bare` and `compact` sizes the face drops the player's name, for a caller that sets it beside the
 * dial. The name is then still the lot's heading, from the caller.
 *
 * @param props - The lot view, the owners, the viewer, the size and the heading id.
 * @returns The dial.
 */
export function LotDial({
  view,
  owners,
  guestId,
  size,
  headingId,
}: LotDialProps) {
  const { lot, clock } = view;
  const lit = Math.round(clock.fill * TICKS);
  const high = lot.highBid;
  const holder = high
    ? (owners.find((owner) => owner.guestId === high.guestId)?.franchiseId ??
      null)
    : null;
  const compact = size === "compact";
  const bare = compact || size === "bare";
  return (
    <div
      {...stylex.props(
        dial.frame,
        size === "hero" && dial.hero,
        (size === "mid" || size === "bare") && dial.mid,
        compact && dial.compact,
      )}
    >
      <span aria-hidden="true" {...stylex.props(dial.bezel)} />
      <span
        aria-hidden="true"
        {...stylex.props(dial.sweep)}
        style={clock.urgent ? ({ opacity: 0.4 } as never) : undefined}
      />
      <span
        aria-hidden="true"
        style={clock.urgent ? ({ "--tick": stage.bad } as never) : undefined}
        {...stylex.props(dial.ring)}
      >
        {Array.from({ length: TICKS }, (_, index) => (
          <i
            // The lights never reorder, so the position is a stable key.
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed ring of lights
            key={index}
            style={{ "--a": `${(index * 360) / TICKS}deg` } as never}
            {...stylex.props(dial.tick, index < lit && dial.tickOn)}
          />
        ))}
        <i
          style={{ "--a": `${(lit * 360) / TICKS}deg` } as never}
          {...stylex.props(dial.head)}
        />
      </span>
      <div {...stylex.props(dial.face, compact && dial.faceCompact)}>
        {bare ? null : (
          <>
            <p {...stylex.props(dial.small)}>
              {PLAYER_ROLE_LABELS[lot.player.role]} · Base{" "}
              {formatLakhs(lot.player.basePrice)}
            </p>
            <h2
              id={headingId}
              {...stylex.props(
                dial.name,
                size === "hero" ? dial.nameHero : dial.nameMid,
              )}
            >
              {lot.player.name}
            </h2>
          </>
        )}
        <p
          key={high?.amountLakhs ?? 0}
          style={high ? teamStyle(holder) : undefined}
          {...stylex.props(
            dial.bid,
            size === "hero" && dial.bidHero,
            (size === "mid" || size === "bare") && dial.bidMid,
            compact && dial.bidCompact,
          )}
        >
          <span {...stylex.props(visuallyHidden.hidden)}>Current bid </span>
          {high ? formatLakhs(high.amountLakhs) : "No bids"}
        </p>
        <p {...stylex.props(dial.small)}>
          {high
            ? `${bare ? "" : "Held by "}${high.displayName}${high.guestId === guestId ? " (you)" : ""}`
            : `Opens at ${formatLakhs(lot.player.basePrice)}`}
        </p>
        <div
          role="timer"
          aria-label="Time left on this lot"
          {...stylex.props(dial.clock)}
        >
          <span
            {...stylex.props(
              lotStyles.seconds,
              clock.urgent && lotStyles.secondsUrgent,
            )}
          >
            {clock.seconds}
            <span {...stylex.props(visuallyHidden.hidden)}> seconds left</span>
          </span>
          <span {...stylex.props(dial.small)}>
            {clock.urgent ? "Closing" : "sec"}
          </span>
        </div>
      </div>
    </div>
  );
}

/** The props for {@link LotTags}. */
type LotTagsProps = {
  /** The open lot. */
  readonly view: LotView;
};

/**
 * The player's category and whether they are overseas, as a list under the dial. The role sits
 * on the dial's face, so it is not repeated here.
 *
 * @param props - The lot view.
 * @returns The tags.
 */
export function LotTags({ view }: LotTagsProps) {
  const player = view.lot.player;
  return (
    <ul
      aria-label="About this player"
      {...stylex.props(lotStyles.tags, lotStyles.tagsCenter, dial.tags)}
    >
      <li {...stylex.props(lotStyles.pill, lotStyles.pillTeam)}>
        {PLAYER_ROLE_LABELS[player.role]}
      </li>
      <li {...stylex.props(lotStyles.pill)}>
        {PLAYER_CATEGORY_LABELS[player.category]}
      </li>
      {player.overseas ? (
        <li {...stylex.props(lotStyles.pill)}>Overseas</li>
      ) : null}
    </ul>
  );
}
