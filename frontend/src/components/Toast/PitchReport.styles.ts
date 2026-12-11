import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const slideOut = stylex.keyframes({
  from: { opacity: 0.2, transform: "translateY(-100%)" },
});

const tuck = stylex.keyframes({
  to: { opacity: 0, transform: "translateY(-100%)" },
});

const creaseOut = stylex.keyframes({
  from: { transform: "scaleX(0)" },
});

const press = stylex.keyframes({
  from: { opacity: 0, transform: "scale(0.6)" },
});

const fade = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(-6px)" },
});

/**
 * The pitch report: a recessed tray that slides out from under the card it
 * belongs to. The card above must sit higher in the stacking order (`z-index`
 * 2 or more) and the tray tucks under it by {@link crossbeam.spaceTrayTuck}.
 *
 * Every animation is off under reduced motion, which leaves the tray in place.
 */
export const styles = stylex.create({
  /** The two live regions. They take no space of their own. */
  region: {
    display: "grid",
    margin: 0,
  },
  /** The tray's frame: it tucks under the card and keeps the card's width, less its corners. */
  tray: {
    position: "relative",
    zIndex: 1,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "flex-start",
    gap: "0.875rem",
    width: "calc(100% - 2rem)",
    marginInline: "auto",
    marginTop: `calc(-1 * ${crossbeam.spaceTrayTuck})`,
    paddingTop: `calc(${crossbeam.spaceTrayTuck} + 1rem)`,
    paddingBottom: "1.125rem",
    paddingInline: "1.125rem",
    borderRadius: "0 0 22px 22px",
    backgroundColor: crossbeam.colorTray,
    boxShadow: crossbeam.shadowTray,
    color: crossbeam.colorChalk,
    animationName: {
      default: slideOut,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "750ms",
    animationTimingFunction: tokens.easingOut,
    animationFillMode: "backwards",
  },
  leaving: {
    animationName: {
      default: tuck,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "420ms",
    animationTimingFunction: tokens.easingInOut,
    animationFillMode: "forwards",
  },
  /** The crease: drawn out from the middle when the tray opens. */
  crease: {
    position: "absolute",
    insetInline: "1.125rem",
    top: `calc(${crossbeam.spaceTrayTuck} + 0.375rem)`,
    height: "2px",
    borderRadius: "2px",
    animationName: {
      default: creaseOut,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "700ms",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "350ms",
    animationFillMode: "backwards",
  },
  /** The icon sits in a raised stud on the recessed tray. */
  stud: {
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    backgroundImage: crossbeam.gradientRocker,
    boxShadow: crossbeam.shadowRockerRaised,
    animationName: {
      default: press,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "500ms",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "450ms",
    animationFillMode: "backwards",
  },
  studIcon: {
    width: "1.375rem",
    height: "1.375rem",
  },
  text: {
    flex: 1,
    display: "grid",
    gap: "0.2rem",
    minWidth: 0,
    paddingTop: "0.2rem",
    animationName: {
      default: fade,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "600ms",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "400ms",
    animationFillMode: "backwards",
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightBold,
    lineHeight: 1.25,
  },
  detail: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
    lineHeight: 1.45,
    textWrap: "pretty",
  },
  close: {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: tokens.sizeTouch,
    height: tokens.sizeTouch,
    marginBlock: "-0.5rem",
    marginInlineEnd: "-0.5rem",
    borderWidth: 0,
    borderRadius: "12px",
    backgroundColor: {
      default: "transparent",
      "@media (hover: hover)": {
        default: "transparent",
        ":hover": "rgba(255, 255, 255, 0.05)",
      },
    },
    color: {
      default: crossbeam.colorChalkMuted,
      "@media (hover: hover)": {
        default: crossbeam.colorChalkMuted,
        ":hover": crossbeam.colorChalk,
      },
    },
    cursor: "pointer",
    outlineColor: crossbeam.colorLime,
    outlineOffset: "2px",
    outlineStyle: {
      default: "none",
      ":focus-visible": "solid",
    },
    outlineWidth: tokens.widthFocusRing,
    transitionProperty: "color, background-color",
    transitionDuration: {
      default: tokens.durationDefault,
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
  },
  closeIcon: {
    width: "1rem",
    height: "1rem",
  },
  hidden: {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
});
