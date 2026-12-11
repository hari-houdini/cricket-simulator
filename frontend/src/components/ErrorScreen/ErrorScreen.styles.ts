import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

const flipIn = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(-40%) scaleY(0.2)" },
  to: { opacity: 1, transform: "none" },
});

const bailA = stylex.keyframes({
  to: { opacity: 0, transform: "translate(-28px, 74px) rotate(-170deg)" },
});

const bailB = stylex.keyframes({
  to: { opacity: 0, transform: "translate(30px, 70px) rotate(150deg)" },
});

const lean = stylex.keyframes({
  "0%": { transform: "rotate(0)" },
  "50%": { transform: "rotate(-4deg)" },
  "100%": { transform: "rotate(-2deg)" },
});

const leanOther = stylex.keyframes({
  "0%": { transform: "rotate(0)" },
  "50%": { transform: "rotate(3deg)" },
  "100%": { transform: "rotate(1deg)" },
});

/** Turns an animation off for people who ask for reduced motion. */
const still = "@media (prefers-reduced-motion: reduce)";

/** The error screen: a frosted card with art, a status pill, a message and actions. */
export const styles = stylex.create({
  wrap: {
    display: "grid",
    placeItems: "center",
    minHeight: "60vh",
    paddingBlock: tokens.spaceLg,
  },
  card: {
    display: "grid",
    gap: "1.125rem",
    justifyItems: "center",
    boxSizing: "border-box",
    width: "min(100%, 34rem)",
    paddingBlock: "1.75rem",
    paddingInline: "1.375rem",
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
    paddingBlock: "3px",
    paddingInline: "12px",
    borderRadius: "999px",
    backgroundColor: crossbeam.colorGulf,
    color: crossbeam.colorGulfInk,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightBold,
  },
  pillError: { backgroundColor: crossbeam.colorError, color: "#1f0300" },
  title: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.75rem, 7vw, 2.5rem)",
    fontWeight: 800,
    lineHeight: 1.12,
  },
  message: {
    margin: 0,
    maxWidth: "28rem",
    color: crossbeam.colorChalkMuted,
  },
  actions: {
    display: "grid",
    gap: "0.625rem",
    width: "100%",
    maxWidth: "22rem",
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
    width: "100%",
    minHeight: crossbeam.heightTab,
    paddingInline: "1.25rem",
    borderColor: crossbeam.colorHairline,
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
    textDecoration: "none",
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
  },
  primary: {
    backgroundImage: crossbeam.gradientSubmit,
    borderColor: "transparent",
    boxShadow: crossbeam.shadowSubmit,
    color: crossbeam.colorLimeInk,
  },
  /** The scoreboard's three tiles. */
  tiles: { display: "flex", gap: "10px" },
  tile: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    overflow: "hidden",
    width: "clamp(56px, 20vw, 84px)",
    height: "clamp(78px, 28vw, 116px)",
    borderRadius: "16px",
    backgroundImage: "linear-gradient(145deg, #15271f, #0d1915)",
    boxShadow: crossbeam.shadowTile,
  },
  tileSeam: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    height: "2px",
    backgroundColor: "rgba(0, 0, 0, 0.55)",
  },
  digit: {
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(2.5rem, 12vw, 4rem)",
    fontWeight: 800,
    lineHeight: 1,
    animationName: { default: flipIn, [still]: "none" },
    animationDuration: "900ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  digitDelay: (index: number) => ({
    animationDelay: `${index * 160 + 300}ms`,
  }),
  /** The stumps and bails. */
  stumps: { width: "150px", height: "120px" },
  stump: {
    fill: "#d8d0bd",
    transformBox: "fill-box",
    transformOrigin: "50% 100%",
    animationName: { default: lean, [still]: "none" },
    animationDuration: "1200ms",
    animationDelay: "600ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  stumpOther: {
    animationName: { default: leanOther, [still]: "none" },
  },
  bail: {
    fill: "#eee6d2",
    transformBox: "fill-box",
    transformOrigin: "center",
    animationDuration: "1600ms",
    animationFillMode: "both",
    animationTimingFunction: "cubic-bezier(0.5, 0, 0.8, 0.6)",
  },
  bailA: {
    animationName: { default: bailA, [still]: "none" },
    animationDelay: "600ms",
  },
  bailB: {
    animationName: { default: bailB, [still]: "none" },
    animationDelay: "750ms",
  },
  ground: { stroke: "rgba(238, 240, 243, 0.3)", strokeWidth: 2 },
  tried: { display: "grid", gap: "4px", justifyItems: "center" },
  triedLabel: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
  plate: {
    paddingBlock: "10px",
    paddingInline: "18px",
    borderRadius: "14px",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowTileInset,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.25rem, 6vw, 1.75rem)",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
    letterSpacing: "0.16em",
    paddingLeft: "calc(18px + 0.16em)",
  },
});
