import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(16px)" },
  to: { opacity: 1, transform: "translateY(0)" },
});

const halo = stylex.keyframes({
  "0%, 100%": { opacity: 0.25, transform: "scale(1)" },
  "50%": { opacity: 0.85, transform: "scale(1.04)" },
});

export const styles = stylex.create({
  list: {
    display: "grid",
    gap: "12px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  item: {
    position: "relative",
    minWidth: 0,
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "560ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  delay: (index: number) => ({ animationDelay: `${120 + index * 55}ms` }),

  /** The control that fills its list item. */
  hit: {
    position: "relative",
    display: "block",
    width: "100%",
    paddingBlock: 0,
    paddingInline: 0,
    borderStyle: "none",
    textAlign: "start",
    backgroundColor: {
      default: stage.surface,
      [media.hover]: { ":hover": stage.surfaceUp },
    },
    boxShadow: {
      default: stage.raisedSm,
      ":active": stage.inset,
    },
  },
  clip: { overflow: "hidden", height: "100%" },
  stackedName: {
    display: "grid",
    gap: "6px",
    justifyItems: "start",
    minWidth: 0,
    maxWidth: "100%",
  },
  nameOneLine: {
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  /** Reserved even when empty, so an owner with no tag is as tall as one with two. */
  tagLine: {
    display: "flex",
    gap: "6px",
    minHeight: "1.5rem",
    alignItems: "center",
  },
  hitOpen: { boxShadow: stage.inset, backgroundColor: stage.ground },
  out: { filter: "saturate(0.45)" },
  /** A ring that breathes round the owner who holds the high bid. */
  leadHalo: {
    position: "absolute",
    left: "-3px",
    right: "-3px",
    top: "-3px",
    bottom: "-3px",
    borderColor: "var(--team)",
    borderRadius: "17px",
    borderStyle: "solid",
    borderWidth: "2px",
    pointerEvents: "none",
    animationName: { default: halo, [media.still]: "none" },
    animationDuration: "1.8s",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
    opacity: { default: 0.8, [media.still]: 0.8 },
  },
  haloChip: { borderRadius: "999px" },
  haloTile: { borderRadius: "26px" },
  you: {
    boxShadow: `${stage.raisedSm}, 0 0 0 1px rgba(var(--team-rgb), 0.55)`,
  },

  name: { fontWeight: 700, overflowWrap: "anywhere" },
  nameRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "6px",
  },
  muted: { color: stage.inkMuted, fontSize: "0.8125rem" },
  purse: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
  },
  status: { color: stage.inkMuted, fontSize: "0.8125rem" },
  statusStrong: { color: stage.ink, fontWeight: 700 },
  /** The remaining purse as a share of ₹100cr. It scales on the x axis, so it never reflows. */
  track: {
    display: "block",
    height: "6px",
    overflow: "hidden",
    borderRadius: "999px",
    backgroundColor: stage.ground,
    boxShadow: "inset 1px 1px 3px rgba(0, 0, 0, 0.7)",
  },
  fill: {
    display: "block",
    height: "100%",
    borderRadius: "999px",
    backgroundColor: "var(--team)",
    transformOrigin: "left center",
    transform: "scaleX(var(--fill, 0))",
    transitionDuration: "700ms",
    transitionProperty: "transform",
    transitionTimingFunction: stage.easeOut,
  },
  pips: {
    display: "flex",
    flexWrap: "nowrap",
    gap: "3px",
  },
  pip: {
    flexGrow: 1,
    flexBasis: 0,
    height: "6px",
    minWidth: "3px",
    maxWidth: "10px",
    borderRadius: "999px",
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    transitionDuration: "400ms",
    transitionProperty: "background-color",
  },
  pipOn: { backgroundColor: "var(--team)" },

  /* cards */
  cardsGrid: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 480px)": "repeat(2, minmax(0, 1fr))",
      [media.wide]: "repeat(3, minmax(0, 1fr))",
    },
  },
  cardBody: { display: "grid", gap: "12px", padding: "16px" },
  cardHead: { display: "flex", alignItems: "center", gap: "10px" },
  cardPurse: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: "8px",
  },
  cardPurseFigure: { fontSize: "1.375rem" },

  /* chips */
  chipsList: {
    display: "flex",
    gap: "10px",
    overflowX: "auto",
    paddingBlock: "8px 14px",
    paddingInline: "4px",
    scrollSnapType: "x proximity",
    scrollPaddingInline: "4px",
  },
  chipsWrap: {
    flexWrap: { default: "nowrap", [media.wide]: "wrap" },
    justifyContent: { default: "flex-start", [media.wide]: "center" },
    overflowX: { default: "auto", [media.wide]: "visible" },
  },
  chipItem: { flexShrink: 0, scrollSnapAlign: "start" },
  chip: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minHeight: "56px",
    paddingBlock: "8px",
    paddingInline: "12px 16px",
    borderRadius: "999px",
  },
  chipText: { display: "grid", gap: "1px", justifyItems: "start" },

  /* rail */
  railList: { gap: "8px" },
  rail: {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: "12px",
    rowGap: "8px",
    padding: "12px 14px",
  },
  railMain: { display: "grid", gap: "2px", minWidth: 0 },
  railEnd: {
    display: "grid",
    gap: "6px",
    justifyItems: "end",
    minWidth: "5.5rem",
  },
  railBar: { gridColumn: "1 / -1" },

  /* tiles */
  tilesGrid: {
    gridTemplateColumns: {
      default: "repeat(2, minmax(0, 1fr))",
      [media.wide]: "repeat(3, minmax(0, 1fr))",
      [media.spread]: "repeat(5, minmax(0, 1fr))",
    },
    gridAutoRows: "1fr",
    gap: "10px",
  },
  tile: {
    boxSizing: "border-box",
    height: "100%",
    position: "relative",
    display: "grid",
    alignContent: "space-between",
    gap: "14px",
    minHeight: "9.5rem",
    padding: "14px",
    overflow: "hidden",
    backgroundImage:
      "linear-gradient(155deg, rgba(var(--team-rgb), 0.34), rgba(var(--team-rgb), 0.07) 62%)",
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
  tileTop: {
    display: "grid",
    gap: "6px",
    justifyItems: "start",
    position: "relative",
  },
  tileBottom: { display: "grid", gap: "8px", position: "relative" },
});
