import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

/**
 * The home page around the lobby card: skip link, masthead, the headline and
 * lede, and the footer with the season steps.
 */
export const styles = stylex.create({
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
    transitionProperty: "transform",
    transitionDuration: {
      default: tokens.durationMicro,
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionTimingFunction: tokens.easingOut,
  },
  /** Above the scene, so the lamps never sit under the wordmark. */
  masthead: {
    position: "relative",
    zIndex: 3,
    display: "flex",
    alignItems: "center",
    minHeight: {
      default: crossbeam.heightMasthead,
      "@media (max-width: 767px)": crossbeam.heightMastheadSmall,
    },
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
    position: "relative",
    zIndex: 1,
    display: "grid",
    justifyItems: "center",
    alignContent: "start",
    gap: {
      default: tokens.spaceLg,
      "@media (max-width: 767px)": tokens.spaceMd,
    },
    paddingTop: {
      default: crossbeam.spaceIntroTop,
      "@media (max-width: 767px)": "0.75rem",
    },
    paddingInline: tokens.spaceMd,
    paddingBottom: tokens.spaceXl,
  },
  /** A faint shade behind copy that sits over the scene, so a beam behind it never washes it out. */
  shade: {
    position: "relative",
    zIndex: 1,
    isolation: "isolate",
    "::before": {
      content: '""',
      position: "absolute",
      inset: {
        default: "-3rem -5rem",
        "@media (max-width: 767px)": "-1.25rem -1rem",
      },
      zIndex: -1,
      borderRadius: "50%",
      backgroundImage: crossbeam.gradientShade,
    },
  },
  intro: {
    maxWidth: crossbeam.widthIntro,
    textAlign: "center",
  },
  headline: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeHeadline,
    fontWeight: 800,
    lineHeight: 1.02,
    letterSpacing: crossbeam.trackingHeadline,
    textWrap: "balance",
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "1s",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "300ms",
    animationFillMode: "backwards",
  },
  lede: {
    order: {
      default: 0,
      "@media (max-width: 767px)": 3,
    },
    maxWidth: crossbeam.widthLede,
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLede,
    lineHeight: 1.55,
    textAlign: "center",
    textWrap: "pretty",
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "1s",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "450ms",
    animationFillMode: "backwards",
  },
  /** A dark band, so the beams never reach the footer's text. */
  footer: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: tokens.spaceMd,
    paddingTop: tokens.spaceLg,
    paddingBottom: tokens.spaceXl,
    paddingInline: crossbeam.spaceGutter,
    borderTopWidth: tokens.borderWidthHairline,
    borderTopStyle: "solid",
    borderTopColor: crossbeam.colorFooterEdge,
    backgroundColor: crossbeam.colorFooter,
  },
  season: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem 1.75rem",
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  step: {
    display: "flex",
    alignItems: "baseline",
    gap: "0.55rem",
    color: crossbeam.colorChalkMuted,
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeStep,
    fontWeight: tokens.fontWeightSemibold,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
  },
  stepNumber: {
    color: crossbeam.colorChalkFaint,
    fontSize: "1rem",
    fontWeight: 400,
    letterSpacing: "0.02em",
    fontVariantNumeric: "tabular-nums",
  },
  disclaimer: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
  },
});
