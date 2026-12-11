import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const sheen = stylex.keyframes({
  "0%": { transform: "translateX(-120%)" },
  "72%": { transform: "translateX(-120%)" },
  "100%": { transform: "translateX(330%)" },
});

const pop = stylex.keyframes({
  from: { opacity: 0, transform: "scale(0.4)" },
  to: { opacity: 1, transform: "scale(1)" },
});

/** The lobby code, its plate, and the copy and share buttons. */
export const styles = stylex.create({
  block: { display: "grid", gap: tokens.spaceSm },
  label: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: tokens.fontWeightMedium,
  },
  /** A recessed plate. The sheen crosses it three times, then rests. */
  plate: {
    position: "relative",
    overflow: "hidden",
    display: "block",
    paddingBlock: "0.875rem",
    paddingInline: "1.25rem",
    borderRadius: "14px",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowTileInset,
    textAlign: "center",
  },
  code: {
    display: "block",
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.75rem, 8vw, 2.25rem)",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
    letterSpacing: "0.16em",
    lineHeight: 1,
    paddingLeft: "0.16em",
  },
  sheen: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: "40%",
    backgroundImage:
      "linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.07), transparent)",
    pointerEvents: "none",
    animationName: {
      default: sheen,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "7s",
    animationDelay: "1.2s",
    animationIterationCount: 3,
    animationTimingFunction: tokens.easingOut,
    transform: "translateX(-120%)",
  },
  actions: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: tokens.spaceSm,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    minHeight: "48px",
    paddingInline: "0.75rem",
    borderColor: {
      default: crossbeam.colorHairline,
      ":hover": "rgba(255, 255, 255, 0.18)",
    },
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: crossbeam.colorTurf,
    boxShadow: crossbeam.shadowTile,
    color: crossbeam.colorChalk,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: tokens.fontWeightBold,
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
    transitionProperty: "border-color, background-color, color",
    transitionDuration: tokens.durationDefault,
  },
  copied: {
    backgroundColor: crossbeam.colorLime,
    borderColor: "transparent",
    color: crossbeam.colorLimeInk,
  },
  tick: {
    animationName: {
      default: pop,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "450ms",
    animationTimingFunction: tokens.easingOut,
    display: "inline-flex",
  },
});
