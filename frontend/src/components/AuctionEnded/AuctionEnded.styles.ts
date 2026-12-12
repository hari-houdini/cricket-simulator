import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

const swing = stylex.keyframes({
  "0%, 38%": { transform: "rotate(40deg)" },
  "52%": { transform: "rotate(0deg)" },
  "60%": { transform: "rotate(9deg)" },
  "68%, 100%": { transform: "rotate(0deg)" },
});

const ring = stylex.keyframes({
  "0%": { opacity: 0.7, transform: "scale(0.3)" },
  "100%": { opacity: 0, transform: "scale(2.6)" },
});

const thud = stylex.keyframes({
  "0%": { transform: "translateY(0)" },
  "40%": { transform: "translateY(3px)" },
  "100%": { transform: "translateY(0)" },
});

const stamp = stylex.keyframes({
  from: { opacity: 0, transform: "rotate(8deg) scale(2)" },
  to: { opacity: 1, transform: "rotate(8deg) scale(1)" },
});

/** Turns an animation off for people who ask for reduced motion. */
const still = "@media (prefers-reduced-motion: reduce)";
const medium = "@media (min-width: 520px)";

/**
 * The auction-ended screen: a frosted card like the not-found page, with a
 * gavel that strikes its block. The motion is transform and opacity, and under
 * reduced motion the gavel simply rests on the block with SOLD stamped.
 */
export const styles = stylex.create({
  wrap: {
    display: "grid",
    placeItems: "center",
    minHeight: "70vh",
    paddingBlock: tokens.spaceLg,
  },
  card: {
    display: "grid",
    gap: "1.125rem",
    justifyItems: "center",
    boxSizing: "border-box",
    width: "min(100%, 36rem)",
    paddingBlock: "1.625rem",
    paddingInline: "1.25rem",
    borderColor: crossbeam.colorCardEdge,
    borderRadius: crossbeam.radiusCard,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientCard,
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    textAlign: "center",
    animationName: { default: rise, [still]: "none" },
    animationDuration: "800ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  pill: {
    display: "inline-flex",
    margin: 0,
    paddingBlock: "3px",
    paddingInline: "12px",
    borderRadius: "999px",
    backgroundColor: crossbeam.colorLime,
    color: crossbeam.colorLimeInk,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightBold,
  },
  art: { position: "relative", width: "min(100%, 15rem)" },
  svg: { display: "block", width: "100%", height: "auto", overflow: "visible" },
  gavel: {
    transformOrigin: "170px 40px",
    animationName: { default: swing, [still]: "none" },
    animationDuration: "1600ms",
    animationDelay: "400ms",
    animationFillMode: "both",
    animationTimingFunction: "cubic-bezier(0.5, 0, 0.2, 1)",
  },
  ring: {
    transformOrigin: "68px 84px",
    opacity: 0,
    animationName: { default: ring, [still]: "none" },
    animationDuration: "1100ms",
    animationDelay: "1050ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  ringLate: { animationDelay: "1200ms" },
  block: {
    animationName: { default: thud, [still]: "none" },
    animationDuration: "500ms",
    animationDelay: "1050ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  sold: {
    position: "absolute",
    right: 0,
    top: "6px",
    paddingBlock: "4px",
    paddingInline: "12px",
    borderColor: crossbeam.colorLime,
    borderRadius: "8px",
    borderStyle: "solid",
    borderWidth: "2px",
    color: crossbeam.colorLime,
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: 800,
    letterSpacing: "0.14em",
    transform: "rotate(8deg)",
    animationName: { default: stamp, [still]: "none" },
    animationDuration: "500ms",
    animationDelay: "1100ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  title: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.75rem, 7vw, 2.625rem)",
    fontWeight: 800,
    lineHeight: 1.1,
  },
  message: {
    margin: 0,
    maxWidth: "27rem",
    color: crossbeam.colorChalkMuted,
  },
  facts: {
    display: "grid",
    gridTemplateColumns: {
      default: "repeat(2, minmax(0, 1fr))",
      [medium]: "repeat(4, minmax(0, 1fr))",
    },
    gap: "10px",
    boxSizing: "border-box",
    width: "100%",
    margin: 0,
  },
  fact: {
    display: "grid",
    gap: "2px",
    paddingBlock: "12px",
    paddingInline: "10px",
    borderRadius: "14px",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: "inset 3px 3px 8px rgba(0, 0, 0, 0.55)",
  },
  factLabel: {
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: 500,
  },
  factValue: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.25rem",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    boxSizing: "border-box",
    width: "100%",
    maxWidth: "22rem",
    minHeight: "54px",
    paddingInline: "1.25rem",
    borderColor: "transparent",
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientSubmit,
    boxShadow: crossbeam.shadowSubmit,
    color: crossbeam.colorLimeInk,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: "1.0625rem",
    fontWeight: tokens.fontWeightBold,
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
  },
  note: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
});
