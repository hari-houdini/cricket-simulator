import * as stylex from "@stylexjs/stylex";

import { crossbeam, league } from "../../shared/const/tokens.stylex";

const still = "@media (prefers-reduced-motion: reduce)";
const wide = "@media (min-width: 900px)";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(10px)" },
});
const beat = stylex.keyframes({
  "50%": { opacity: 0.5, transform: "scale(0.55)" },
});

/** StyleX rules for {@link LeagueEnded}, from the final-table prototype. */
export const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "min(100%, 1040px)",
    marginInline: "auto",
    paddingBlock: "8px 96px",
    color: crossbeam.colorChalk,
  },
  intro: {
    display: "grid",
    gap: "12px",
    justifyItems: "start",
    paddingBlock: "8px 22px",
  },
  status: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    margin: 0,
    paddingBlock: "6px",
    paddingInline: "14px",
    borderRadius: "999px",
    backgroundColor: league.carbon0,
    boxShadow:
      "inset 2px 2px 6px rgba(0, 0, 0, 0.6), inset -1px -1px 4px rgba(255, 255, 255, 0.028)",
    color: crossbeam.colorLime,
    fontSize: "0.8125rem",
    fontWeight: 700,
  },
  pulse: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: crossbeam.colorLime,
    animationName: { default: beat, [still]: "none" },
    animationDuration: "2400ms",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.75rem, 7vw, 3rem)",
    fontWeight: 800,
    lineHeight: 1.08,
    textWrap: "balance",
  },
  lede: {
    margin: 0,
    maxWidth: "46ch",
    color: league.chalk2,
  },
  results: { paddingBottom: "20px" },
  cols: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [wide]: "minmax(0, 1.55fr) minmax(280px, 1fr)",
    },
    gap: "20px",
    alignItems: "start",
  },
  loading: {
    margin: 0,
    paddingBlock: "48px",
    textAlign: "center",
    color: league.chalk2,
  },
  side: {
    display: "grid",
    gap: "14px",
    boxSizing: "border-box",
    paddingBlock: "20px",
    paddingInline: "20px",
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
    position: { default: "static", [wide]: "sticky" },
    top: { default: "auto", [wide]: "16px" },
    animationName: { default: rise, [still]: "none" },
    animationDuration: "700ms",
    animationDelay: "300ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  sideTitle: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.25rem",
    fontWeight: 800,
  },
  facts: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "8px",
    margin: 0,
  },
  fact: {
    paddingBlock: "10px",
    paddingInline: "12px",
    borderRadius: "14px",
    backgroundColor: league.carbon0,
    boxShadow:
      "inset 2px 2px 6px rgba(0, 0, 0, 0.55), inset -1px -1px 4px rgba(255, 255, 255, 0.028)",
  },
  factLabel: { color: league.chalk2, fontSize: "0.75rem" },
  factValue: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.25rem",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
  },
  note: {
    margin: 0,
    color: league.chalk2,
    fontSize: "0.875rem",
    textAlign: "center",
  },
});
