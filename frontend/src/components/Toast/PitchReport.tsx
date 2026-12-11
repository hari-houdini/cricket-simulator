"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { toneStyle } from "./Notice.styles";
import { styles } from "./PitchReport.styles";
import { pitchReportSchema } from "./Toast.schema";
import type { PitchReportNotice } from "./Toast.types";
import { ToastIcon } from "./ToastIcon";

/** How long the tray takes to tuck back under its card, in ms. Matches the leave animation. */
const LEAVE_MS = 420;

/** What a screen reader hears before the title, so the tone is never colour alone. */
const SPOKEN_TONE = {
  error: "Error",
  warning: "Warning",
  info: "Info",
  success: "Done",
} as const;

/**
 * The pitch report: a notice that belongs to one card. It sits under the card
 * as a recessed tray that slides out from beneath it, so a message such as a
 * wrong lobby code appears right where the guest is working. Use the
 * scoreboard ({@link Toast}, through `notify`) for messages that belong to the
 * whole app.
 *
 * The component keeps two live regions in the page from the start, a polite
 * one and an assertive one, and puts the tray into whichever fits the tone, so
 * a screen reader hears each notice as it appears. Errors use the assertive
 * region. The tray tucks away on its own when `notice` clears, after
 * {@link LEAVE_MS}, or at once under reduced motion.
 *
 * Place it directly after the card in the same stack, with the card raised
 * above it (`z-index` 2 or more).
 *
 * @param props.notice - What to say, or `null` for nothing.
 * @param props.onDismiss - Dismisses the notice. Leave it out for a notice the guest cannot dismiss, such as progress.
 * @returns The two live regions, with the tray in one of them.
 * @throws {ZodError} When the notice has an empty title, or an unknown tone.
 */
export function PitchReport({
  notice,
  onDismiss,
}: {
  readonly notice: PitchReportNotice | null;
  readonly onDismiss?: (() => void) | undefined;
}) {
  const [shown, setShown] = useState<PitchReportNotice | null>(notice);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (notice) {
      setShown(notice);
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const timer = window.setTimeout(() => {
      setShown(null);
      setLeaving(false);
    }, LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const parsed = shown ? pitchReportSchema.parse(shown) : null;

  const tray = parsed ? (
    <div {...stylex.props(styles.tray, leaving && styles.leaving)}>
      <span
        aria-hidden="true"
        {...stylex.props(styles.crease, toneStyle("line", parsed.tone))}
      />
      <span
        aria-hidden="true"
        {...stylex.props(styles.stud, toneStyle("text", parsed.tone))}
      >
        <span {...stylex.props(styles.studIcon)}>
          <ToastIcon tone={parsed.tone} />
        </span>
      </span>
      <div {...stylex.props(styles.text)}>
        <p {...stylex.props(styles.title)}>
          <span {...stylex.props(styles.hidden)}>
            {SPOKEN_TONE[parsed.tone]}:{" "}
          </span>
          {parsed.title}
        </p>
        {parsed.message ? (
          <p {...stylex.props(styles.detail)}>{parsed.message}</p>
        ) : null}
      </div>
      {onDismiss && !leaving ? (
        <button
          type="button"
          aria-label={`Dismiss: ${parsed.title}`}
          onClick={onDismiss}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              onDismiss();
            }
          }}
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
    </div>
  ) : null;

  return (
    <>
      {/* A <div>, not an <output>: the tray holds block elements, which an <output> may not. */}
      {/* biome-ignore lint/a11y/useSemanticElements: see the note above */}
      <div role="status" {...stylex.props(styles.region)}>
        {parsed?.tone === "error" ? null : tray}
      </div>
      <div role="alert" {...stylex.props(styles.region)}>
        {parsed?.tone === "error" ? tray : null}
      </div>
    </>
  );
}
