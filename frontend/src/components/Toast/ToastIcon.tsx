import * as stylex from "@stylexjs/stylex";

import type { ToastProps } from "./Toast.types";

const styles = stylex.create({
  icon: { display: "block", width: "100%", height: "100%" },
});

/**
 * The drawn icon for a tone: a cross in a circle for an error, a triangle for a
 * warning, an "i" for info and a tick for success. The shapes differ, so the
 * tone does not rely on colour. It takes the colour of its parent through
 * `currentColor`, and it is hidden from assistive technology because the
 * notice's words carry the tone.
 *
 * @param props.tone - The tone to draw. Defaults to info.
 * @returns A decorative SVG.
 */
export function ToastIcon({
  tone = "info",
}: {
  readonly tone?: ToastProps["tone"];
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...stylex.props(styles.icon)}
    >
      {tone === "error" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M9 9l6 6M15 9l-6 6" />
        </>
      ) : null}
      {tone === "warning" ? (
        <>
          <path d="M12 3.5 2.8 19.5h18.4Z" />
          <path d="M12 10v4M12 17h.01" />
        </>
      ) : null}
      {tone === "info" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      ) : null}
      {tone === "success" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12.5l2.7 2.7L16 9.5" />
        </>
      ) : null}
    </svg>
  );
}
