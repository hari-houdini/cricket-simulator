import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";

const settle = stylex.keyframes({
  from: { opacity: 0, transform: "scale(0.94)" },
  to: { opacity: 1, transform: "scale(1)" },
});

const spin = stylex.keyframes({
  from: { transform: "rotate(0deg)" },
  to: { transform: "rotate(360deg)" },
});

const breathe = stylex.keyframes({
  "0%, 100%": { opacity: 0.55 },
  "50%": { opacity: 1 },
});

/** The dial that holds the lot: a raised bezel, sixty lights, a slow sweep and a sunken face. */
export const dial = stylex.create({
  frame: {
    position: "relative",
    flexShrink: 0,
    aspectRatio: "1 / 1",
    animationName: { default: settle, [media.still]: "none" },
    animationDuration: "800ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  hero: { width: "25rem", maxWidth: "100%" },
  mid: { width: "20rem", maxWidth: "100%" },
  compact: { width: "11.5rem", maxWidth: "100%" },
  bezel: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: "50%",
    backgroundColor: stage.surface,
    backgroundImage:
      "radial-gradient(circle at 28% 22%, rgba(255, 255, 255, 0.06), transparent 52%)",
    boxShadow: stage.raised,
  },
  sweep: {
    position: "absolute",
    left: "3%",
    right: "3%",
    top: "3%",
    bottom: "3%",
    borderRadius: "50%",
    backgroundImage:
      "conic-gradient(from 0deg, transparent 0deg 230deg, rgba(var(--team-rgb), 0.3) 360deg)",
    animationName: { default: spin, [media.still]: "none" },
    animationDuration: "9s",
    animationIterationCount: "infinite",
    animationTimingFunction: "linear",
  },
  ring: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  tick: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    transform: "rotate(var(--a))",
    opacity: 0.16,
    transitionDuration: "250ms",
    transitionProperty: "opacity",
    "::before": {
      content: '""',
      position: "absolute",
      left: "calc(50% - 1.5px)",
      top: "2%",
      width: "3px",
      height: "5%",
      borderRadius: "2px",
      backgroundColor: "var(--tick, var(--team))",
    },
  },
  tickOn: { opacity: 1 },
  /** The bright bead that rides the edge of the lit lights. */
  head: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    transform: "rotate(var(--a))",
    transitionDuration: { default: "900ms", [media.still]: "0ms" },
    transitionProperty: "transform",
    transitionTimingFunction: stage.easeOut,
    "::before": {
      content: '""',
      position: "absolute",
      left: "calc(50% - 5px)",
      top: "0.5%",
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "var(--tick, var(--team))",
      boxShadow: "0 0 14px 3px var(--tick, var(--team))",
      animationName: { default: breathe, [media.still]: "none" },
      animationDuration: "1.6s",
      animationIterationCount: "infinite",
    },
  },
  face: {
    position: "absolute",
    left: "13%",
    right: "13%",
    top: "13%",
    bottom: "13%",
    display: "grid",
    alignContent: "center",
    justifyItems: "center",
    gap: "clamp(3px, 1.4vw, 8px)",
    padding: "5%",
    borderRadius: "50%",
    backgroundColor: stage.ground,
    backgroundImage:
      "radial-gradient(circle at 50% 0%, rgba(var(--team-rgb), 0.14), transparent 62%)",
    boxShadow: `${stage.inset}, 0 0 0 1px rgba(var(--team-rgb), 0.22)`,
    textAlign: "center",
  },
  faceCompact: { gap: "2px", padding: "3%" },
  name: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    lineHeight: 1.05,
    overflowWrap: "anywhere",
    textWrap: "balance",
  },
  nameHero: { fontSize: "clamp(1.125rem, 0.6rem + 3.4vw, 1.75rem)" },
  nameMid: { fontSize: "clamp(1rem, 0.5rem + 3vw, 1.5rem)" },
  bid: {
    margin: 0,
    color: "var(--team)",
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontWeight: 800,
    fontVariantNumeric: "tabular-nums",
    letterSpacing: "-0.02em",
    lineHeight: 1,
  },
  bidHero: { fontSize: "clamp(1.625rem, 0.6rem + 6vw, 2.875rem)" },
  bidMid: { fontSize: "clamp(1.5rem, 0.5rem + 5vw, 2.375rem)" },
  bidCompact: { fontSize: "clamp(1.125rem, 0.5rem + 4vw, 1.625rem)" },
  small: {
    margin: 0,
    color: stage.inkMuted,
    fontSize: "clamp(0.6875rem, 0.55rem + 0.6vw, 0.8125rem)",
    lineHeight: 1.25,
  },
  clock: { display: "flex", alignItems: "baseline", gap: "5px" },
  tags: { marginTop: "12px" },
});
