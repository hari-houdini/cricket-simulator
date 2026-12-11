import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(60%)" },
});

const flip = stylex.keyframes({
  "0%": { transform: "perspective(240px) rotateX(-180deg)" },
  "60%": { transform: "perspective(240px) rotateX(12deg)" },
  "100%": { transform: "perspective(240px) rotateX(0)" },
});

const tick = stylex.keyframes({
  from: { opacity: 0, transform: "perspective(200px) rotateX(-90deg)" },
});

const fade = stylex.keyframes({
  from: { opacity: 0 },
});

const drain = stylex.keyframes({
  to: { transform: "scaleX(0)" },
});

/** Marks the slab, so its life bar can pause while the slab is hovered or focused. */
export const slabMarker = stylex.defaultMarker();

/**
 * The scoreboard: the app's default notice. A raised slab with a tone flap that
 * turns over, a headline that clicks in letter by letter, and a bar that drains
 * over the notice's life and waits while the slab is hovered or focused.
 *
 * It inherits the font of the page it appears on. Every animation is off under
 * reduced motion, which leaves the slab in its resting state.
 */
export const styles = stylex.create({
  slab: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "stretch",
    gap: tokens.spaceMd,
    width: "100%",
    paddingBlock: "0.75rem",
    paddingInline: "0.75rem 1rem",
    overflow: "hidden",
    borderRadius: "18px",
    backgroundImage: crossbeam.gradientSlab,
    boxShadow: crossbeam.shadowSlab,
    color: crossbeam.colorChalk,
    fontFamily: "inherit",
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "750ms",
    animationTimingFunction: tokens.easingOut,
    animationFillMode: "backwards",
  },
  flap: {
    position: "relative",
    flexShrink: 0,
    alignSelf: "center",
    display: "grid",
    placeItems: "center",
    width: "52px",
    aspectRatio: "1",
    borderRadius: "10px",
    boxShadow: crossbeam.shadowFlap,
    animationName: {
      default: flip,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "700ms",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "200ms",
    animationFillMode: "backwards",
    // The seam across the middle of the flap.
    "::after": {
      content: '""',
      position: "absolute",
      insetInline: 0,
      top: "50%",
      height: "1px",
      backgroundColor: "rgba(0, 0, 0, 0.28)",
    },
  },
  flapIcon: {
    width: "1.5rem",
    height: "1.5rem",
  },
  text: {
    flex: 1,
    display: "grid",
    alignContent: "center",
    gap: "0.2rem",
    minWidth: 0,
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightBold,
    lineHeight: 1.25,
  },
  /** One letter of the headline. `white-space: pre` keeps the spaces between them. */
  char: {
    display: "inline-block",
    whiteSpace: "pre",
    transformOrigin: "50% 0",
    animationName: {
      default: tick,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "420ms",
    animationTimingFunction: tokens.easingOut,
    animationFillMode: "backwards",
  },
  /**
   * When one letter clicks in.
   *
   * @param animationDelay - The wait, so the letters click in left to right.
   */
  charAt: (animationDelay: string) => ({ animationDelay }),
  detail: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
    lineHeight: 1.45,
    textWrap: "pretty",
    animationName: {
      default: fade,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "600ms",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "650ms",
    animationFillMode: "backwards",
  },
  close: {
    alignSelf: "center",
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
  /** The bar drains over the notice's life, and waits while the slab is hovered or focused. */
  life: {
    position: "absolute",
    insetInline: "0.75rem",
    bottom: 0,
    height: "2px",
    borderRadius: "2px",
    transformOrigin: "0 50%",
    animationName: {
      default: drain,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationTimingFunction: "linear",
    animationFillMode: "forwards",
    animationPlayState: {
      default: "running",
      [stylex.when.ancestor(":hover")]: "paused",
      [stylex.when.ancestor(":focus-within")]: "paused",
    },
  },
  /**
   * How long the life bar takes to drain.
   *
   * @param animationDuration - The notice's life, in CSS time.
   */
  lifeFor: (animationDuration: string) => ({ animationDuration }),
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
