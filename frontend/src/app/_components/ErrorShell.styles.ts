import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

/** The shell for the app-wide error pages: masthead, main, and the Crossbeam ground. */
export const styles = stylex.create({
  shell: {
    // A stacking context, so the background layer at z-index -1 stays above the
    // shell's own colour and below its content.
    isolation: "isolate",
    display: "grid",
    flex: 1,
    gridTemplateRows: "auto 1fr",
    backgroundColor: crossbeam.colorGround,
    backgroundImage: crossbeam.gradientPage,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontText,
    lineHeight: 1.5,
  },
  masthead: {
    display: "flex",
    alignItems: "center",
    minHeight: crossbeam.heightMastheadSmall,
    paddingInline: crossbeam.spaceGutter,
  },
  wordmark: {
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightBold,
    letterSpacing: crossbeam.trackingCaps,
    textDecoration: "none",
    textTransform: "uppercase",
    outlineColor: crossbeam.colorLime,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
  },
  main: { paddingInline: crossbeam.spaceGutter },
});
