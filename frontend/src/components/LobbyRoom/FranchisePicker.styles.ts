import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";
import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

const stamp = stylex.keyframes({
  from: { opacity: 0, transform: "scale(1.8)" },
  to: { opacity: 1, transform: "scale(1)" },
});

/**
 * The franchise radios: ten team-tinted tiles of one size. An open one stands off the ground, the
 * viewer's pick gets a ring in its own colour, and one another owner holds is pressed in and
 * muted. Each tile says its state in words, so colour is never the only signal.
 */
export const styles = stylex.create({
  fieldset: { minWidth: 0, margin: 0, padding: 0, border: 0 },
  legend: {
    padding: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.125rem",
    fontWeight: tokens.fontWeightBold,
  },
  hint: {
    margin: 0,
    marginTop: "4px",
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
  grid: {
    display: "grid",
    gap: "10px",
    marginTop: tokens.spaceMd,
    gridAutoRows: "1fr",
    gridTemplateColumns: {
      default: "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 900px)": "repeat(3, minmax(0, 1fr))",
      "@media (min-width: 1180px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  cell: {
    position: "relative",
    minWidth: 0,
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "600ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  delay: (index: number) => ({ animationDelay: `${index * 45 + 200}ms` }),
  /** The radio covers its tile, invisible, so a click or a tap anywhere picks it. */
  input: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    margin: 0,
    opacity: 0,
    cursor: "pointer",
    zIndex: 1,
  },
  tile: {
    position: "relative",
    display: "grid",
    alignContent: "space-between",
    gap: "14px",
    boxSizing: "border-box",
    height: "100%",
    minHeight: "9.5rem",
    padding: "14px",
    overflow: "hidden",
    borderRadius: stage.radiusMd,
    backgroundColor: stage.surface,
    backgroundImage:
      "linear-gradient(155deg, rgba(var(--team-rgb), 0.34), rgba(var(--team-rgb), 0.07) 62%)",
    boxShadow: stage.raised,
    color: stage.ink,
    fontFamily: "var(--font-red-hat-text), system-ui, sans-serif",
    transitionDuration: "260ms",
    transitionProperty: "box-shadow, background-color",
    transitionTimingFunction: stage.easeOut,
  },
  hoverable: {
    transform: {
      default: "none",
      [media.hover]: { ":hover": "translateY(-2px)" },
    },
    transitionProperty: "box-shadow, background-color, transform",
  },
  focused: {
    outlineColor: stage.ink,
    outlineOffset: "3px",
    outlineStyle: "solid",
    outlineWidth: "2px",
  },
  picked: {
    boxShadow: `${stage.raised}, 0 0 0 3px var(--team)`,
  },
  yours: {
    boxShadow: `${stage.raised}, 0 0 0 3px var(--team), 0 0 26px rgba(var(--team-rgb), 0.35)`,
  },
  taken: {
    backgroundColor: stage.ground,
    backgroundImage:
      "linear-gradient(155deg, rgba(var(--team-rgb), 0.12), transparent 70%)",
    boxShadow: stage.inset,
    cursor: "not-allowed",
    filter: "saturate(0.45)",
  },
  watermark: {
    position: "absolute",
    right: "-4px",
    top: "-14px",
    color: "rgba(var(--team-rgb), 0.2)",
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "4.75rem",
    fontWeight: 900,
    letterSpacing: "-0.04em",
    lineHeight: 1,
    pointerEvents: "none",
    userSelect: "none",
  },
  top: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "2.75rem",
    paddingBlock: "0.25rem",
    paddingInline: "0.5rem",
    borderRadius: "999px",
    backgroundColor: "var(--team)",
    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.18) inset",
    color: stage.inkOnTeam,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "0.75rem",
    fontWeight: 800,
    letterSpacing: "0.04em",
    lineHeight: 1,
  },
  lockIcon: {
    display: "inline-flex",
    color: stage.ink,
    animationName: { default: stamp, [media.still]: "none" },
    animationDuration: "500ms",
    animationTimingFunction: stage.easeOut,
  },
  bottom: { position: "relative", display: "grid", gap: "4px" },
  name: {
    color: stage.ink,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1rem",
    fontWeight: 800,
    lineHeight: 1.2,
    overflowWrap: "anywhere",
    textWrap: "balance",
  },
  status: {
    color: stage.inkMuted,
    fontSize: "0.8125rem",
    lineHeight: 1.3,
  },
  statusStrong: { color: stage.ink, fontWeight: 700 },
});
