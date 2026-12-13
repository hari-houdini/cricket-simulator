import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";

const pop = stylex.keyframes({
  "0%": { transform: "scale(0.86)", opacity: 0.4 },
  "55%": { transform: "scale(1.06)", opacity: 1 },
  "100%": { transform: "scale(1)", opacity: 1 },
});

const pulse = stylex.keyframes({
  "0%, 100%": { opacity: 1 },
  "50%": { opacity: 0.4 },
});

const sheen = stylex.keyframes({
  from: { transform: "translateX(-120%) skewX(-18deg)" },
  to: { transform: "translateX(260%) skewX(-18deg)" },
});

const tick = stylex.keyframes({
  from: { transform: "scale(0.4)", opacity: 0 },
  to: { transform: "scale(1)", opacity: 1 },
});

export const styles = stylex.create({
  /* identity */
  identity: { display: "grid", gap: "10px", minWidth: 0 },
  name: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "clamp(1.625rem, 1.1rem + 2.6vw, 2.5rem)",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    lineHeight: 1.05,
    overflowWrap: "anywhere",
    textWrap: "balance",
  },
  nameXl: {
    fontSize: "clamp(2.125rem, 1.2rem + 5vw, 4rem)",
  },
  nameCenter: { textAlign: "center" },
  tags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  tagsCenter: { justifyContent: "center" },
  pill: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "28px",
    paddingInline: "12px",
    borderRadius: "999px",
    backgroundColor: stage.ground,
    boxShadow: stage.inset,
    color: stage.ink,
    fontSize: "0.8125rem",
    fontWeight: 600,
  },
  pillTeam: {
    backgroundColor: "rgba(var(--team-rgb), 0.18)",
    boxShadow: "0 0 0 1px rgba(var(--team-rgb), 0.6) inset",
  },

  /* figures */
  figures: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "12px",
    margin: 0,
  },
  figuresStack: { gridTemplateColumns: "minmax(0, 1fr)", textAlign: "center" },
  figure: {
    display: "grid",
    alignContent: "start",
    gap: "4px",
    minWidth: 0,
    margin: 0,
    padding: "12px 14px",
    borderRadius: stage.radiusSm,
    backgroundColor: stage.ground,
    boxShadow: stage.inset,
  },
  figureLabel: {
    margin: 0,
    color: stage.inkMuted,
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  figureValue: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "clamp(1.375rem, 1rem + 1.6vw, 1.875rem)",
    fontWeight: 800,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1.1,
  },
  figureBig: {
    fontSize: "clamp(2rem, 1.2rem + 4vw, 3.25rem)",
    letterSpacing: "-0.02em",
  },
  bid: { color: "var(--team)" },
  bidEmpty: { color: stage.inkMuted },
  bumped: {
    animationName: { default: pop, [media.still]: "none" },
    animationDuration: "520ms",
    animationTimingFunction: stage.easeOut,
  },
  holder: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "6px",
    margin: 0,
    color: stage.inkMuted,
    fontSize: "0.8125rem",
  },

  /* timer */
  timer: {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr) auto",
    alignItems: "center",
    gap: "12px",
  },
  seconds: {
    minWidth: "2ch",
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1.75rem",
    fontWeight: 800,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1,
  },
  secondsUrgent: {
    color: stage.bad,
    animationName: { default: pulse, [media.still]: "none" },
    animationDuration: "0.8s",
    animationIterationCount: "infinite",
  },
  track: {
    display: "block",
    height: "10px",
    overflow: "hidden",
    borderRadius: "999px",
    backgroundColor: stage.ground,
    boxShadow: stage.inset,
  },
  fill: {
    display: "block",
    height: "100%",
    borderRadius: "999px",
    backgroundColor: "var(--team)",
    transformOrigin: "left center",
    transform: "scaleX(var(--fill, 1))",
    transitionDuration: "250ms",
    transitionProperty: "transform, background-color",
    transitionTimingFunction: "linear",
  },
  fillUrgent: { backgroundColor: stage.bad },
  word: {
    color: stage.inkMuted,
    fontSize: "0.75rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  wordUrgent: { color: stage.bad },
  digits: {
    display: "inline-flex",
    alignItems: "baseline",
    gap: "6px",
  },
  digitsNum: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "clamp(2.25rem, 1.5rem + 3vw, 3.25rem)",
    fontWeight: 800,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1,
  },

  /* action */
  act: { display: "grid", gap: "10px" },
  button: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    width: "100%",
    minHeight: "58px",
    overflow: "hidden",
    paddingInline: "24px",
    borderStyle: "none",
    borderRadius: stage.radiusSm,
    backgroundColor: {
      default: "var(--team)",
      [media.hover]: { ":hover": "var(--team)" },
    },
    boxShadow: {
      default:
        "0 10px 24px rgba(var(--team-rgb), 0.28), 6px 6px 14px rgba(0, 0, 0, 0.5), -4px -4px 10px rgba(255, 255, 255, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.45)",
      ":active":
        "inset 5px 5px 12px rgba(0, 0, 0, 0.35), inset -3px -3px 8px rgba(255, 255, 255, 0.2)",
    },
    color: stage.inkOnTeam,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1.1875rem",
    fontWeight: 800,
    letterSpacing: "-0.005em",
  },
  buttonPill: {
    borderRadius: "999px",
    minHeight: "60px",
    paddingInline: "40px",
  },
  buttonAuto: { width: "auto" },
  buttonOff: {
    backgroundColor: stage.surface,
    boxShadow: stage.raisedSm,
    color: stage.inkMuted,
    cursor: "not-allowed",
  },
  buttonLeading: {
    backgroundColor: "rgba(var(--team-rgb), 0.16)",
    boxShadow: "0 0 0 1px rgba(var(--team-rgb), 0.7) inset",
    color: stage.ink,
  },
  /** A sheen that sweeps across the live button now and then, so it reads as ready. */
  sheen: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "40%",
    backgroundImage:
      "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.42), transparent)",
    pointerEvents: "none",
    animationName: { default: sheen, [media.still]: "none" },
    animationDelay: "1.2s",
    animationDuration: "3.2s",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  },
  note: {
    margin: 0,
    color: stage.inkMuted,
    fontSize: "0.875rem",
    lineHeight: 1.45,
  },
  noteCenter: { textAlign: "center" },
  link: {
    display: "inline",
    padding: 0,
    borderStyle: "none",
    backgroundColor: "transparent",
    color: stage.ink,
    cursor: "pointer",
    font: "inherit",
    fontWeight: 700,
    textDecorationLine: "underline",
    textUnderlineOffset: "3px",
  },

  /** The views that replace the bid button: priced out, locked, out of the auction. */
  callout: {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    alignItems: "start",
    gap: "12px",
    padding: "14px 16px",
    borderRadius: stage.radiusSm,
    backgroundColor: stage.ground,
    boxShadow: stage.inset,
  },
  calloutIcon: {
    display: "grid",
    placeItems: "center",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: stage.surface,
    boxShadow: stage.raisedSm,
  },
  calloutWarn: { color: stage.warn },
  calloutOut: { color: stage.bad },
  calloutLock: { color: "var(--team)" },
  calloutBody: { display: "grid", gap: "6px", minWidth: 0 },
  calloutTitle: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1.0625rem",
    fontWeight: 800,
  },
  sums: {
    display: "flex",
    flexWrap: "wrap",
    gap: "4px 16px",
    margin: 0,
  },
  sum: { display: "flex", gap: "6px", margin: 0 },
  sumKey: { margin: 0, color: stage.inkMuted, fontSize: "0.8125rem" },
  sumValue: {
    margin: 0,
    fontSize: "0.8125rem",
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
  },
  sumShort: { color: stage.warn },

  /* done */
  done: {
    display: "grid",
    justifyItems: "center",
    gap: "16px",
    padding: "28px 20px",
    textAlign: "center",
  },
  doneMark: {
    display: "grid",
    placeItems: "center",
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    backgroundColor: "var(--team)",
    boxShadow:
      "0 12px 28px rgba(var(--team-rgb), 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45)",
    color: stage.inkOnTeam,
    animationName: { default: tick, [media.still]: "none" },
    animationDuration: "700ms",
    animationTimingFunction: stage.easeOut,
  },
  doneTitle: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "clamp(1.625rem, 1.2rem + 2vw, 2.25rem)",
    fontWeight: 800,
    letterSpacing: "-0.02em",
  },
  doneActions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "10px",
  },
  ghost: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "44px",
    paddingInline: "18px",
    borderStyle: "none",
    borderRadius: "999px",
    backgroundColor: stage.surface,
    boxShadow: { default: stage.raisedSm, ":active": stage.inset },
    color: stage.ink,
    fontWeight: 700,
  },
});
