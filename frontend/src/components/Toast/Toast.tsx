import * as stylex from "@stylexjs/stylex";
import type { KeyboardEvent } from "react";

import { toneStyle } from "./Notice.styles";
import { toastSchema } from "./Toast.schema";
import { slabMarker, styles } from "./Toast.styles";
import type { ToastProps } from "./Toast.types";
import { ToastIcon } from "./ToastIcon";

/** What a screen reader hears before the headline, so the tone is never colour alone. */
const SPOKEN_TONE = {
  error: "Error",
  warning: "Warning",
  info: "Info",
  success: "Done",
} as const;

/** Headlines longer than this appear whole: letter-by-letter would drag. */
const MAX_SPLIT_LENGTH = 48;

/** The gap between letters clicking in, in ms. */
const LETTER_STEP_MS = 18;

/** When the first letter clicks in, in ms, after the flap has started to turn. */
const LETTER_START_MS = 300;

/**
 * The scoreboard: the app's default notice. A raised slab with a tone flap
 * (its icon shape tells the tone as well as its colour), a headline and an
 * optional detail line. Sonner places it at the bottom of the screen.
 *
 * `error` uses `role="alert"`, which interrupts the screen reader right away.
 * The other tones use `role="status"`, which waits for a pause. The spoken text
 * starts with the tone ("Error: ..."), and the animated letters are hidden from
 * assistive technology in favour of the whole headline. Toasts never take
 * focus and never block the page. With `onDismiss`, a 44px button dismisses the
 * notice, and Escape does the same while focus is inside it.
 *
 * @param props - The tone, headline and detail, plus `onDismiss` and `lifeMs`.
 * @returns A `<div>` announced to assistive technology.
 * @throws {ZodError} When the message is empty or the tone is unknown.
 */
export function Toast(props: ToastProps) {
  const { onDismiss, lifeMs } = props;
  const parsed = toastSchema.parse(props);
  const headline = parsed.title ?? parsed.message;
  const detail = parsed.title ? parsed.message : undefined;

  /**
   * Dismisses on Escape. The dismiss button is the only thing in the notice
   * that takes focus, so the handler sits there.
   *
   * @param event - The key press on the dismiss button.
   */
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && onDismiss) {
      event.stopPropagation();
      onDismiss();
    }
  }

  return (
    <div
      role={parsed.tone === "error" ? "alert" : "status"}
      {...stylex.props(slabMarker, styles.slab)}
    >
      <span
        aria-hidden="true"
        {...stylex.props(styles.flap, toneStyle("flap", parsed.tone))}
      >
        <span {...stylex.props(styles.flapIcon)}>
          <ToastIcon tone={parsed.tone} />
        </span>
      </span>
      <div {...stylex.props(styles.text)}>
        <p {...stylex.props(styles.title)}>
          <span {...stylex.props(styles.hidden)}>
            {SPOKEN_TONE[parsed.tone]}:{" "}
          </span>
          {headline.length <= MAX_SPLIT_LENGTH ? (
            <>
              <span aria-hidden="true">
                {Array.from(headline, (letter, index) => (
                  <span
                    // Letters never reorder, so the index is a stable key.
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed, never-reordered letters
                    key={index}
                    {...stylex.props(
                      styles.char,
                      styles.charAt(
                        `${LETTER_START_MS + index * LETTER_STEP_MS}ms`,
                      ),
                    )}
                  >
                    {letter}
                  </span>
                ))}
              </span>
              <span {...stylex.props(styles.hidden)}>{headline}</span>
            </>
          ) : (
            headline
          )}
        </p>
        {detail ? <p {...stylex.props(styles.detail)}>{detail}</p> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          aria-label={`Dismiss: ${headline}`}
          onClick={onDismiss}
          onKeyDown={onKeyDown}
          {...stylex.props(styles.close)}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            {...stylex.props(styles.closeIcon)}
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      ) : null}
      {lifeMs ? (
        <span
          aria-hidden="true"
          {...stylex.props(
            styles.life,
            toneStyle("line", parsed.tone),
            styles.lifeFor(`${lifeMs}ms`),
          )}
        />
      ) : null}
    </div>
  );
}
