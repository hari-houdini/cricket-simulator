import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

/** The Crossbeam shell for the lobby: masthead, the room, and a thin footer. */
export const styles = stylex.create({
  /** Fills the body's column, so the footer sits at the bottom of a short page. */
  shell: {
    // A stacking context, so the background layer at z-index -1 stays above the
    // shell's own colour and below its content.
    isolation: "isolate",
    display: "grid",
    flex: 1,
    gridTemplateRows: "auto 1fr auto",
    backgroundColor: crossbeam.colorGround,
    backgroundImage: crossbeam.gradientPage,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontText,
    lineHeight: 1.5,
    caretColor: crossbeam.colorLime,
    overflowX: "hidden",
  },
  /** Off screen until it takes keyboard focus. */
  skipLink: {
    position: "absolute",
    left: tokens.spaceMd,
    top: tokens.spaceMd,
    zIndex: 100,
    paddingBlock: "0.75rem",
    paddingInline: "1.125rem",
    borderRadius: tokens.radiusSm,
    backgroundColor: crossbeam.colorLime,
    color: crossbeam.colorLimeInk,
    fontWeight: tokens.fontWeightSemibold,
    textDecoration: "none",
    transform: {
      default: "translateY(-200%)",
      ":focus": "none",
    },
  },
  masthead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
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
    outlineStyle: {
      default: "none",
      ":focus-visible": "solid",
    },
    outlineWidth: tokens.widthFocusRing,
  },
  main: {
    minWidth: 0,
    paddingInline: crossbeam.spaceGutter,
    paddingBottom: tokens.spaceXl,
  },
  footer: {
    paddingBlock: tokens.spaceMd,
    paddingInline: crossbeam.spaceGutter,
    borderTopColor: crossbeam.colorFooterEdge,
    borderTopStyle: "solid",
    borderTopWidth: "1px",
    backgroundColor: crossbeam.colorFooter,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
  },
});
