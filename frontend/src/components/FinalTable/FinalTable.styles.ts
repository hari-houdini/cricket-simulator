import * as stylex from "@stylexjs/stylex";

import { crossbeam, league } from "../../shared/const/tokens.stylex";

/** Turns an animation off for people who ask for reduced motion. */
const still = "@media (prefers-reduced-motion: reduce)";
const roomy = "@media (min-width: 560px)";
const tiny = "@media (max-width: 359px)";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(10px)" },
});
const grow = stylex.keyframes({ from: { transform: "scaleX(0)" } });
const sweep = stylex.keyframes({
  from: { opacity: 0, transform: "translateX(-110%)" },
  "15%": { opacity: 1 },
  "85%": { opacity: 1 },
  to: { opacity: 0, transform: "translateX(260%)" },
});
const line = stylex.keyframes({
  from: { opacity: 0, transform: "scaleX(0)" },
});
const settle = stylex.keyframes({ to: { opacity: 0.86 } });
const mute = stylex.keyframes({ to: { filter: "saturate(0.15)" } });

const ownRing = "rgba(156, 196, 232, 0.8)";

/**
 * StyleX rules for {@link FinalTable}, from the final-table prototype. The bars grow in each
 * team's colour, a light sweeps the line under fourth, then the teams that are out fade and
 * lose their colour.
 */
export const styles = stylex.create({
  card: {
    boxSizing: "border-box",
    minWidth: 0,
    borderColor: league.glassLine,
    borderRadius: "24px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: {
      default: "#181b21",
      "@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))":
        league.glass,
    },
    boxShadow:
      "0 18px 40px -18px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
    backdropFilter: "blur(18px) saturate(1.25)",
    WebkitBackdropFilter: "blur(18px) saturate(1.25)",
    paddingBlock: { default: "12px 8px", [roomy]: "14px 10px" },
    paddingInline: { default: "6px", [roomy]: "12px", [tiny]: "4px" },
  },
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0 6px",
  },
  head: {
    paddingBlock: "0 2px",
    paddingInline: { default: "4px", [roomy]: "8px" },
    color: league.chalk2,
    fontSize: "0.75rem",
    fontWeight: 600,
    textAlign: "right",
  },
  headLeft: { textAlign: "left" },
  headAbbr: { textDecoration: "none" },
  cell: {
    paddingBlock: { default: "9px", [roomy]: "10px", [tiny]: "8px" },
    paddingInline: { default: "4px", [roomy]: "8px", [tiny]: "3px" },
    backgroundColor: league.carbon2,
    color: crossbeam.colorChalk,
    fontSize: { default: "0.9375rem", [tiny]: "0.875rem" },
    fontVariantNumeric: "tabular-nums",
    textAlign: "right",
  },
  cellOut: { color: league.chalk2 },
  cellIn: {
    backgroundColor: league.carbon3,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.06)",
  },
  first: {
    width: { default: "1.9rem", [tiny]: "1.6rem" },
    paddingInlineStart: { default: "8px", [tiny]: "6px" },
    borderStartStartRadius: "14px",
    borderEndStartRadius: "14px",
    textAlign: "left",
  },
  last: {
    paddingInlineEnd: { default: "8px", [roomy]: "10px" },
    borderStartEndRadius: "14px",
    borderEndEndRadius: "14px",
  },
  pos: { fontWeight: 400 },
  posIn: { color: crossbeam.colorLime, fontWeight: 800 },
  teamCell: { textAlign: "left" },
  // The viewer's own row is outlined, one edge at a time, because a row cannot take a border.
  ownMiddle: {
    boxShadow: `inset 0 1px 0 ${ownRing}, inset 0 -1px 0 ${ownRing}`,
  },
  ownFirst: {
    boxShadow: `inset 1px 1px 0 ${ownRing}, inset 0 -1px 0 ${ownRing}`,
  },
  ownLast: {
    boxShadow: `inset -1px 1px 0 ${ownRing}, inset 0 -1px 0 ${ownRing}`,
  },
  row: {
    animationName: { default: rise, [still]: "none" },
    animationDuration: "600ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  rowDelay: (index: number) => ({ animationDelay: `${index * 60}ms` }),
  rowOut: {
    animationName: { default: `${rise}, ${settle}`, [still]: "none" },
    animationDuration: "600ms, 700ms",
    animationFillMode: "both, forwards",
    animationTimingFunction: `${league.easeOut}, ${league.easeOut}`,
    opacity: { default: null, [still]: 0.86 },
  },
  rowOutDelay: (index: number) => ({
    animationDelay: `${index * 60}ms, 2000ms`,
  }),
  team: {
    display: "flex",
    flexDirection: { default: "column", [roomy]: "row" },
    flexWrap: "wrap",
    alignItems: { default: "flex-start", [roomy]: "center" },
    gap: { default: "4px", [roomy]: "8px" },
  },
  name: { display: "flex", alignItems: "center", gap: "8px", minWidth: 0 },
  dot: (hex: string) => ({
    flexShrink: 0,
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: hex,
    boxShadow: "0 0 0 2px rgba(0, 0, 0, 0.35)",
  }),
  abbr: {
    fontFamily: crossbeam.fontDisplay,
    fontWeight: 800,
    letterSpacing: "0.02em",
  },
  full: {
    display: { default: "none", [roomy]: "inline" },
    color: league.chalk2,
    fontSize: "0.875rem",
    fontWeight: 400,
  },
  tag: (hex: string) => ({
    display: "inline-block",
    paddingBlock: 0,
    paddingInline: { default: "7px", [roomy]: "9px" },
    borderRadius: "999px",
    backgroundColor: hex,
    color: "#0a0d14",
    fontSize: { default: "0.625rem", [roomy]: "0.6875rem" },
    fontWeight: 800,
    lineHeight: 1.7,
  }),
  track: {
    boxSizing: "border-box",
    width: "100%",
    flexBasis: { default: "auto", [roomy]: "100%" },
    height: "4px",
    borderRadius: "999px",
    backgroundColor: league.carbon0,
    boxShadow: "inset 1px 1px 3px rgba(0, 0, 0, 0.7)",
    overflow: "hidden",
  },
  fill: {
    display: "block",
    height: "100%",
    borderRadius: "999px",
    transformOrigin: "left",
    animationName: { default: grow, [still]: "none" },
    animationDuration: "1100ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  fillPaint: (hex: string, percent: number, index: number) => ({
    width: `${percent}%`,
    backgroundImage: `linear-gradient(90deg, ${hex}, ${hex}99)`,
    animationDelay: `${150 + index * 70}ms`,
  }),
  fillOut: {
    animationName: { default: `${grow}, ${mute}`, [still]: "none" },
    animationDuration: "1100ms, 700ms",
    animationFillMode: "both, forwards",
    animationTimingFunction: `${league.easeOut}, ${league.easeOut}`,
    filter: { default: null, [still]: "saturate(0.15)" },
  },
  cutCell: {
    paddingBlock: "4px",
    paddingInline: 0,
    overflow: "hidden",
  },
  cut: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    height: "24px",
    overflow: "hidden",
    color: crossbeam.colorLime,
    fontSize: "0.75rem",
    fontWeight: 800,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  rule: {
    flex: 1,
    height: "2px",
    backgroundImage: `linear-gradient(90deg, transparent, ${crossbeam.colorLime})`,
    boxShadow: "0 5px 14px rgba(206, 220, 0, 0.45)",
    transformOrigin: "left",
    animationName: { default: line, [still]: "none" },
    animationDuration: "1100ms",
    animationDelay: "1300ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  ruleRight: {
    backgroundImage: `linear-gradient(270deg, transparent, ${crossbeam.colorLime})`,
    transformOrigin: "right",
  },
  light: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "34%",
    height: "100%",
    backgroundImage:
      "linear-gradient(90deg, transparent, rgba(238, 240, 243, 0.55), transparent)",
    opacity: 0,
    pointerEvents: "none",
    animationName: { default: sweep, [still]: "none" },
    animationDuration: "1300ms",
    animationDelay: "1300ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  label: { flexShrink: 0 },
});
