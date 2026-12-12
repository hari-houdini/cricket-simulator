import * as stylex from "@stylexjs/stylex";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import { formatLakhs } from "../../shared/utils/format-money";
import { styles } from "./AuctionEnded.styles";

/** The props for {@link AuctionEnded}. */
type AuctionEndedProps = {
  /** The lobby's name, shown under the button. */
  readonly lobbyName: string;
  /** The lobby's code. */
  readonly code: string;
  /** How many players the viewer bought. */
  readonly squadSize: number;
  /** What the viewer spent, in lakhs. */
  readonly spentLakhs: number;
  /** What the viewer has left, in lakhs. */
  readonly purseLakhs: number;
  /** How many owners are in the lobby. */
  readonly owners: number;
  /** Opens the XI selection screen. */
  readonly onProceed: () => void;
};

/**
 * The gavel strikes its block and stamps SOLD. Decorative: the headline says it in words.
 *
 * @returns The art.
 */
function HammerArt() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.art)}>
      <svg
        viewBox="0 0 200 120"
        focusable="false"
        aria-hidden="true"
        {...stylex.props(styles.svg)}
      >
        <circle
          cx="68"
          cy="84"
          r="26"
          fill="none"
          stroke="#cedc00"
          strokeWidth="2"
          {...stylex.props(styles.ring)}
        />
        <circle
          cx="68"
          cy="84"
          r="26"
          fill="none"
          stroke="#cedc00"
          strokeWidth="1.5"
          {...stylex.props(styles.ring, styles.ringLate)}
        />
        <g {...stylex.props(styles.block)}>
          <rect x="26" y="68" width="84" height="22" rx="8" fill="#262b33" />
          <rect
            x="26"
            y="68"
            width="84"
            height="6"
            rx="3"
            fill="rgba(255,255,255,.07)"
          />
          <rect x="14" y="90" width="108" height="10" rx="5" fill="#14171c" />
        </g>
        <g {...stylex.props(styles.gavel)}>
          <rect x="76" y="34" width="96" height="12" rx="6" fill="#8e95a1" />
          <rect x="48" y="12" width="36" height="54" rx="9" fill="#cfd5dd" />
          <rect
            x="48"
            y="12"
            width="36"
            height="12"
            rx="6"
            fill="rgba(255,255,255,.35)"
          />
          <rect
            x="48"
            y="52"
            width="36"
            height="14"
            rx="6"
            fill="rgba(0,0,0,.2)"
          />
        </g>
      </svg>
      <span {...stylex.props(styles.sold)}>SOLD</span>
    </div>
  );
}

/**
 * The screen an owner sees when the last lot is sold: a gavel strikes, the
 * squad's numbers are shown, and one button opens the Playing XI screen. It is
 * a gate, so nothing else is on the page, and the button is the only action.
 *
 * @param props - The lobby, the owner's numbers and the proceed handler.
 * @returns The screen.
 */
export function AuctionEnded({
  lobbyName,
  code,
  squadSize,
  spentLakhs,
  purseLakhs,
  owners,
  onProceed,
}: AuctionEndedProps) {
  const facts = [
    { label: "Your squad", value: `${squadSize} of ${SQUAD_SIZE}` },
    { label: "You spent", value: formatLakhs(spentLakhs) },
    { label: "Purse left", value: formatLakhs(purseLakhs) },
    { label: "Owners", value: String(owners) },
  ];
  return (
    <div {...stylex.props(styles.wrap)}>
      <section aria-labelledby="ended-title" {...stylex.props(styles.card)}>
        <p {...stylex.props(styles.pill)}>
          <span {...stylex.props(visuallyHidden.hidden)}>Status: </span>
          Auction closed
        </p>
        <HammerArt />
        <h1 id="ended-title" {...stylex.props(styles.title)}>
          The auction is over
        </h1>
        <p {...stylex.props(styles.message)}>
          Every squad is full. Next, name your starting XI and an impact player.
          You will have 2 minutes to lock it.
        </p>
        <dl {...stylex.props(styles.facts)}>
          {facts.map((fact) => (
            <div key={fact.label} {...stylex.props(styles.fact)}>
              <dt {...stylex.props(styles.factLabel)}>{fact.label}</dt>
              <dd {...stylex.props(styles.factValue)}>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={onProceed}
          {...stylex.props(styles.button)}
        >
          Pick your Playing XI
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M3 9h11M10 4l5 5-5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <p {...stylex.props(styles.note)}>
          {lobbyName} · lobby {code}
        </p>
      </section>
    </div>
  );
}
