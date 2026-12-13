import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";
import { crossbeam } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
  to: { opacity: 1, transform: "translateY(0)" },
});

const breathe = stylex.keyframes({
  "0%, 100%": { opacity: 1 },
  "50%": { opacity: 0.45 },
});

export const styles = stylex.create({
  list: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "12px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  listStack: {
    gridTemplateColumns: {
      default: "repeat(3, minmax(0, 1fr))",
      [media.wide]: "minmax(0, 1fr)",
    },
  },
  tileStack: {
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.wide]: "auto minmax(0, 1fr)",
    },
    alignItems: { default: "start", [media.wide]: "center" },
    columnGap: { default: 0, [media.wide]: "14px" },
    minHeight: { default: "5.25rem", [media.wide]: "4.5rem" },
  },
  item: { display: "block", minWidth: 0 },
  delay: (index: number) => ({
    animationDelay: `${index * 70}ms`,
  }),
  enter: {
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "560ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },

  /* tiles: three raised keys that press in when their drawer is open */
  tile: {
    display: "grid",
    gap: "2px",
    justifyItems: "start",
    width: "100%",
    minHeight: "5.25rem",
    paddingBlock: "14px",
    paddingInline: "16px",
    boxSizing: "border-box",
    textAlign: "start",
    borderColor: {
      default: crossbeam.colorHairline,
      [media.hover]: { ":hover": "rgba(255, 255, 255, 0.18)" },
    },
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: crossbeam.colorTurf,
    boxShadow: {
      default: crossbeam.shadowTile,
      ":active": crossbeam.shadowTileInset,
    },
    color: crossbeam.colorChalk,
  },
  tileOpen: {
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowTileInset,
  },
  count: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "clamp(1.75rem, 1.2rem + 2.4vw, 2.5rem)",
    fontWeight: 800,
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
  },
  label: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: stage.inkMuted,
    fontSize: "0.8125rem",
    fontWeight: 600,
    letterSpacing: "0.04em",
  },
  dot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "var(--team)",
  },
  dotUnsold: { backgroundColor: stage.warn },
  dotLeft: {
    backgroundColor: "transparent",
    boxShadow: `0 0 0 2px ${stage.inkMuted} inset`,
  },
  hint: {
    color: stage.inkMuted,
    fontSize: "0.75rem",
  },

  /* bar: one segmented progress bar, with the three counts as legend buttons */
  barWrap: { display: "grid", gap: "12px" },
  bar: {
    display: "flex",
    gap: "3px",
    height: "14px",
    overflow: "hidden",
    padding: "3px",
    borderRadius: "999px",
    backgroundColor: stage.ground,
    boxShadow: stage.inset,
  },
  seg: {
    minWidth: "6px",
    borderRadius: "999px",
    transformOrigin: "left center",
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "700ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  segSold: { backgroundColor: "var(--team)" },
  segUnsold: { backgroundColor: stage.warn },
  segBlock: {
    backgroundColor: stage.ink,
    animationName: { default: breathe, [media.still]: "none" },
    animationDuration: "1.6s",
    animationIterationCount: "infinite",
  },
  segLeft: { backgroundColor: "rgba(255, 255, 255, 0.16)" },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  pill: {
    display: "inline-flex",
    alignItems: "baseline",
    gap: "8px",
    minHeight: "44px",
    paddingInline: "16px",
    borderStyle: "none",
    borderRadius: "999px",
    boxShadow: {
      default: stage.raisedSm,
      ":active": stage.inset,
    },
    backgroundColor: stage.surface,
  },
  pillOpen: { boxShadow: stage.inset, backgroundColor: stage.ground },
  pillCount: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1.125rem",
    fontWeight: 800,
    fontVariantNumeric: "tabular-nums",
  },

  /* strip: three buttons in one glass bar, divided by hairlines */
  strip: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    margin: 0,
    padding: "4px",
    listStyle: "none",
  },
  cell: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "center",
    columnGap: "8px",
    width: "100%",
    minHeight: "48px",
    paddingBlock: "8px",
    paddingInline: "10px",
    borderStyle: "none",
    borderRadius: stage.radiusSm,
    backgroundColor: {
      default: "transparent",
      [media.hover]: { ":hover": "rgba(255, 255, 255, 0.06)" },
    },
    color: "inherit",
  },
  cellOpen: { backgroundColor: "rgba(var(--team-rgb), 0.22)" },
  cellRule: {
    borderLeftColor: stage.line,
    borderLeftStyle: "solid",
    borderLeftWidth: "1px",
  },
});
