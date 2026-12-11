import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../shared/const/tokens.stylex";

/**
 * Document-level styles for the root layout. Each route group styles its own
 * shell; the stadium shell is in `(game)/layout.styles.ts`.
 *
 * `body` keeps the stadium font and text colour as a base, because Storybook
 * wraps the stadium-era components in it.
 *
 * The app is dark-only, so `color-scheme` is fixed to `dark` and the browser's
 * own form controls and scrollbars match the palette.
 */
export const styles = stylex.create({
  /**
   * `html` owns the canvas colour. When a page rubber-bands past its edge, the
   * browser shows the canvas under it, so the canvas takes the darkest ground
   * colour and the bounce never reads as a stray band. This works in every
   * browser; `overscroll-behavior` would stop the bounce, but it is not
   * available in older targets, so nothing depends on it.
   */
  root: {
    backgroundColor: crossbeam.colorGround,
    colorScheme: "dark",
    height: "100%",
  },
  body: {
    backgroundColor: tokens.colorBackdropBase,
    color: tokens.colorText,
    fontFamily: tokens.fontSans,
    minHeight: "100%",
    display: "flex",
    flexDirection: "column",
    WebkitFontSmoothing: "antialiased",
  },
});
