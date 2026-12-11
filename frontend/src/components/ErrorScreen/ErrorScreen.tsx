import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import type { ReactNode } from "react";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import { styles } from "./ErrorScreen.styles";

/** The props for {@link ErrorScreen}. */
type ErrorScreenProps = {
  /** The picture at the top. It is decorative, so it is hidden from screen readers. */
  readonly art: ReactNode;
  /** The short status in the pill, such as "Not found". */
  readonly label: string;
  /** The page's `h1`. */
  readonly title: string;
  /** One or two sentences that say what happened and what to do. */
  readonly message: string;
  /** Whether this is a failure on our side, which gives the pill the error colour. */
  readonly failure?: boolean;
  /** A code the guest typed, shown on a plate and spoken letter by letter. */
  readonly code?: string;
  /** A retry action, shown first. Leave it out when retrying cannot help. */
  readonly onRetry?: () => void;
};

/**
 * The shared "not found" and "something went wrong" screen: a frosted card with
 * art, a status pill, the headline, a message, and the way out. **Back to home**
 * is always there. **Try again** appears only when the caller can retry, since
 * retrying a page that does not exist cannot help.
 *
 * @param props.art - The decorative picture.
 * @param props.label - The status pill's text.
 * @param props.title - The `h1`.
 * @param props.message - What happened and what to do.
 * @param props.failure - Whether the failure is ours, for the pill colour.
 * @param props.code - A lobby code to show, if any.
 * @param props.onRetry - Retries the page, if it can.
 * @returns The screen.
 */
export function ErrorScreen({
  art,
  label,
  title,
  message,
  failure = false,
  code,
  onRetry,
}: ErrorScreenProps) {
  return (
    <div {...stylex.props(styles.wrap)}>
      <section aria-labelledby="error-title" {...stylex.props(styles.card)}>
        <div aria-hidden="true">{art}</div>
        {code ? (
          <div {...stylex.props(styles.tried)}>
            <p {...stylex.props(styles.triedLabel)}>Code you tried</p>
            <span aria-hidden="true" {...stylex.props(styles.plate)}>
              {code}
            </span>
            <span {...stylex.props(visuallyHidden.hidden)}>
              {code.split("").join(" ")}
            </span>
          </div>
        ) : null}
        <p {...stylex.props(styles.pill, failure && styles.pillError)}>
          <span {...stylex.props(visuallyHidden.hidden)}>Status: </span>
          {label}
        </p>
        <h1 id="error-title" {...stylex.props(styles.title)}>
          {title}
        </h1>
        <p {...stylex.props(styles.message)}>{message}</p>
        <div {...stylex.props(styles.actions)}>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              {...stylex.props(styles.button, styles.primary)}
            >
              Try again
            </button>
          ) : null}
          <Link
            href="/"
            {...stylex.props(styles.button, !onRetry && styles.primary)}
          >
            Back to home
          </Link>
        </div>
      </section>
    </div>
  );
}

/**
 * The scoreboard art: three flip tiles that settle on a number, such as 4 0 4.
 *
 * @param props.digits - Three characters, one per tile.
 * @returns The tiles.
 */
export function ScoreboardArt({ digits }: { readonly digits: string }) {
  return (
    <div {...stylex.props(styles.tiles)}>
      {digits.split("").map((digit, index) => (
        // The three tiles never reorder, so the position is a stable key.
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed three-tile row
        <div key={index} {...stylex.props(styles.tile)}>
          <span {...stylex.props(styles.digit, styles.digitDelay(index))}>
            {digit}
          </span>
          <span {...stylex.props(styles.tileSeam)} />
        </div>
      ))}
    </div>
  );
}

/**
 * The bails-off art: three stumps whose bails fall away. Used when a lobby
 * code matches no lobby.
 *
 * @returns The stumps.
 */
export function BailsOffArt() {
  return (
    <svg
      viewBox="0 0 150 120"
      focusable="false"
      aria-hidden="true"
      {...stylex.props(styles.stumps)}
    >
      <rect
        x="40"
        y="34"
        width="9"
        height="74"
        rx="4"
        {...stylex.props(styles.stump)}
      />
      <rect
        x="70"
        y="34"
        width="9"
        height="74"
        rx="4"
        {...stylex.props(styles.stump, styles.stumpOther)}
      />
      <rect
        x="100"
        y="34"
        width="9"
        height="74"
        rx="4"
        {...stylex.props(styles.stump)}
      />
      <rect
        x="42"
        y="28"
        width="30"
        height="5"
        rx="2.5"
        {...stylex.props(styles.bail, styles.bailA)}
      />
      <rect
        x="76"
        y="28"
        width="30"
        height="5"
        rx="2.5"
        {...stylex.props(styles.bail, styles.bailB)}
      />
      <line
        x1="10"
        y1="110"
        x2="140"
        y2="110"
        strokeLinecap="round"
        {...stylex.props(styles.ground)}
      />
    </svg>
  );
}
