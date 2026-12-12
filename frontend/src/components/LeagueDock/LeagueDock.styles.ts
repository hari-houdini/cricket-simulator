import * as stylex from "@stylexjs/stylex";

import { crossbeam, league } from "../../shared/const/tokens.stylex";

const still = "@media (prefers-reduced-motion: reduce)";
const medium = "@media (min-width: 480px)";
const supportsBlur =
  "@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(30px)" },
});
const trayIn = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px) scale(0.98)" },
});
const drop = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(-10px)" },
});
const segPop = stylex.keyframes({ from: { transform: "scaleY(2.4)" } });

/** The shared keyboard focus ring: 3px gulf blue, only for `:focus-visible`. */
const ring = {
  outlineColor: crossbeam.colorGulf,
  outlineOffset: "3px",
  outlineStyle: { default: "none", ":focus-visible": "solid" },
  outlineWidth: "3px",
} as const;

/**
 * StyleX rules for {@link LeagueDock}, from the diagonal-pill prototype: a frosted pill fixed to
 * the bottom edge, and a glass tray of raised buttons, recessed player rows and a log above it.
 */
export const styles = stylex.create({
  wrap: {
    position: "fixed",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
    display: "flex",
    flexDirection: "column-reverse",
    alignItems: "center",
    gap: "10px",
    boxSizing: "border-box",
    paddingBlock: "8px calc(10px + env(safe-area-inset-bottom, 0px))",
    paddingInline: "12px",
    pointerEvents: "none",
  },
  btn: {
    pointerEvents: "auto",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    minHeight: "48px",
    paddingBlock: 0,
    paddingInline: "20px",
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: "14px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: league.gradientButton,
    boxShadow: league.shadowRaised,
    color: crossbeam.colorChalk,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: "0.9375rem",
    fontWeight: 700,
    transitionDuration: "250ms",
    transitionProperty: "transform, box-shadow, background-color, border-color",
    transitionTimingFunction: league.easeOut,
    ...ring,
  },
  btnDone: { color: crossbeam.colorChalk },
  btnOff: {
    backgroundImage: "none",
    backgroundColor: league.carbon2,
    borderColor: "rgba(255,255,255,0.06)",
    boxShadow: "none",
    color: league.chalk2,
    cursor: "not-allowed",
  },
  pill: {
    minHeight: "52px",
    paddingInline: "20px",
    borderRadius: "999px",
    gap: "10px",
    backgroundImage: "none",
    backgroundColor: {
      default: "#181b21",
      [supportsBlur]: "rgba(24,27,33,0.75)",
    },
    backdropFilter: { default: null, [supportsBlur]: "blur(18px)" },
    WebkitBackdropFilter: { default: null, [supportsBlur]: "blur(18px)" },
    animationName: { default: rise, [still]: "none" },
    animationDuration: "800ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  pillPaused: {
    boxShadow: `0 0 0 2px ${league.giallo}, 5px 5px 12px ${league.shadeDark}`,
  },
  chevron: {
    display: "grid",
    transitionDuration: "300ms",
    transitionProperty: "transform",
    transitionTimingFunction: league.easeOut,
  },
  chevronOpen: { transform: "rotate(180deg)" },
  tray: {
    pointerEvents: "auto",
    boxSizing: "border-box",
    display: "grid",
    gap: "16px",
    width: "min(100%, 560px)",
    maxHeight: "70vh",
    overflowY: "auto",
    padding: "16px",
    borderColor: league.glassLine,
    borderRadius: "24px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: {
      default: "rgba(20,23,28,0.97)",
      [supportsBlur]: league.glass,
    },
    backdropFilter: {
      default: null,
      [supportsBlur]: "blur(18px) saturate(1.25)",
    },
    WebkitBackdropFilter: {
      default: null,
      [supportsBlur]: "blur(18px) saturate(1.25)",
    },
    boxShadow:
      "0 18px 40px -18px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.06)",
    color: crossbeam.colorChalk,
    scrollbarColor: "#3a414c transparent",
    animationName: { default: trayIn, [still]: "none" },
    animationDuration: "280ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  pair: { display: "grid", gap: "12px" },
  cell: { display: "grid", gap: "6px" },
  ctl: {
    justifyContent: "flex-start",
    gap: "12px",
    boxSizing: "border-box",
    width: "100%",
    minHeight: "56px",
    paddingBlock: "8px",
    paddingInline: "16px",
    textAlign: "left",
  },
  tx: { display: "grid", minWidth: 0, lineHeight: 1.25 },
  txSmall: {
    color: league.chalk2,
    fontSize: "0.8125rem",
    fontWeight: 500,
  },
  txSmallOff: { color: league.chalk3 },
  why: {
    margin: 0,
    color: league.chalk2,
    fontSize: "0.8125rem",
  },
  meter: { display: "flex", gap: "4px", marginTop: "6px" },
  seg: {
    flex: 1,
    height: "8px",
    borderRadius: "4px",
    backgroundColor: league.carbon0,
    boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.7)",
    transitionDuration: "400ms",
    transitionProperty: "background-color",
    transitionTimingFunction: league.easeOut,
  },
  segOn: (hex: string, rgb: string) => ({
    backgroundColor: hex,
    boxShadow: `0 2px 8px -2px rgba(${rgb}, 0.7)`,
  }),
  segFresh: {
    animationName: { default: segPop, [still]: "none" },
    animationDuration: "600ms",
    animationTimingFunction: league.easeOut,
  },
  plist: {
    display: "grid",
    gridTemplateColumns: { default: "1fr", [medium]: "1fr 1fr" },
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  pl: {
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    gap: "0 10px",
    alignItems: "center",
    paddingBlock: "8px",
    paddingInline: "12px",
    borderRadius: "14px",
    backgroundColor: league.carbon0,
    boxShadow: league.shadowWell,
  },
  av: (hex: string) => ({
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    gridRow: "1 / span 2",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    backgroundColor: hex,
    color: "#0a0d14",
    fontFamily: crossbeam.fontDisplay,
    fontSize: "0.9375rem",
    fontWeight: 800,
  }),
  avVoted: (hex: string) => ({
    boxShadow: `0 0 0 3px ${league.carbon0}, 0 0 0 5px ${hex}`,
  }),
  avLog: {
    width: "26px",
    height: "26px",
    fontSize: "0.75rem",
    gridRow: "auto",
  },
  pn: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "2px 6px",
    fontWeight: 700,
  },
  ps: { color: league.chalk2, fontSize: "0.8125rem" },
  tag: {
    paddingInline: "7px",
    borderRadius: "999px",
    backgroundColor: league.carbon4,
    color: crossbeam.colorChalk,
    fontSize: "0.6875rem",
    fontWeight: 700,
    lineHeight: 1.6,
  },
  log: {
    display: "grid",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  ev: {
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    gap: "10px",
    alignItems: "center",
    color: league.chalk2,
    fontSize: "0.875rem",
    lineHeight: 1.35,
  },
  evNew: {
    animationName: { default: drop, [still]: "none" },
    animationDuration: "550ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  evText: { color: crossbeam.colorChalk, fontWeight: 600 },
  empty: { color: league.chalk3, fontSize: "0.875rem" },
});
