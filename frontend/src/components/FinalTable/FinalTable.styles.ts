import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";
import { crossbeam } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
  to: { opacity: 1, transform: "none" },
});
const grow = stylex.keyframes({
  from: { transform: "scaleX(0)" },
  to: { transform: "scaleX(var(--fill, 0))" },
});
const settle = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

/**
 * The league table as owner-style tiles inside a glass block. Every row reads its own `--team`,
 * `--team-rgb` and `--fill` from the inline style on its list item.
 */
export const styles = stylex.create({
  block: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    display: "grid",
    gap: "12px",
    padding: "16px",
    borderColor: "rgba(206, 255, 230, 0.14)",
    borderRadius: crossbeam.radiusCard,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage:
      "linear-gradient(165deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.02))",
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    color: stage.ink,
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.25rem",
    fontWeight: 800,
  },
  list: {
    display: "grid",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
    gridTemplateColumns: "minmax(0, 1fr)",
  },
  delay: (index: number) => ({ animationDelay: `${120 + index * 55}ms` }),

  /* the tile */
  row: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    gridTemplateAreas: '"pos main" "stats stats"',
    alignItems: "center",
    columnGap: "12px",
    rowGap: "10px",
    boxSizing: "border-box",
    minWidth: 0,
    overflow: "hidden",
    isolation: "isolate",
    padding: "12px 14px",
    borderRadius: stage.radiusMd,
    backgroundColor: stage.surface,
    boxShadow: stage.raisedSm,
    color: stage.ink,
    /** The wash is the points bar: it fills from the left to the team's share of the best. */
    "::before": {
      content: '""',
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      zIndex: -1,
      pointerEvents: "none",
      backgroundImage:
        "linear-gradient(90deg, rgba(var(--team-rgb), 0.55), rgba(var(--team-rgb), 0.16))",
      transformOrigin: "left center",
      transform: "scaleX(var(--fill, 0))",
      animationName: { default: grow, [media.still]: "none" },
      animationDuration: "900ms",
      animationDelay: "400ms",
      animationFillMode: "backwards",
      animationTimingFunction: stage.easeOut,
    },
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "560ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  out: {
    filter: "saturate(0.4)",
    opacity: 0.82,
  },
  mine: {
    boxShadow: `${stage.raisedSm}, 0 0 0 2px var(--team), 0 0 22px rgba(var(--team-rgb), 0.35)`,
  },
  watermark: {
    position: "absolute",
    right: "-2px",
    top: "-12px",
    zIndex: -1,
    color: "rgba(var(--team-rgb), 0.2)",
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "4rem",
    fontWeight: 900,
    letterSpacing: "-0.04em",
    lineHeight: 1,
    pointerEvents: "none",
    userSelect: "none",
  },
  pos: {
    gridArea: "pos",
    display: "inline-grid",
    placeItems: "center",
    minWidth: "2.25rem",
    height: "1.75rem",
    paddingInline: "10px",
    borderRadius: "999px",
    backgroundColor: "var(--team)",
    color: stage.inkOnTeam,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "0.875rem",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 900,
  },
  main: { gridArea: "main", display: "grid", gap: "4px", minWidth: 0 },
  name: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1rem",
    fontWeight: 800,
    lineHeight: 1.15,
    overflowWrap: "anywhere",
  },
  sub: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" },
  status: {
    paddingBlock: "1px",
    paddingInline: "8px",
    borderRadius: "999px",
    backgroundColor: "rgba(8, 11, 17, 0.45)",
    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.22)",
    color: stage.ink,
    fontSize: "0.6875rem",
    fontWeight: 800,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  owner: { color: stage.ink, fontSize: "0.8125rem", fontWeight: 600 },
  stats: {
    gridArea: "stats",
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "6px",
    margin: 0,
  },
  stat: {
    display: "grid",
    gap: "1px",
    margin: 0,
    paddingBlock: "6px",
    paddingInline: "10px",
    borderRadius: stage.radiusSm,
    backgroundColor: "rgba(8, 11, 17, 0.5)",
    boxShadow: stage.inset,
  },
  key: { margin: 0, fontSize: "0.6875rem", letterSpacing: "0.06em" },
  abbr: { textDecoration: "none", color: stage.inkMuted },
  value: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "0.9375rem",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
  },
  points: { color: "var(--team)" },

  /* the playoff line */
  cut: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    gridColumn: "1 / -1",
    paddingBlock: "4px",
    animationName: { default: settle, [media.still]: "none" },
    animationDuration: "600ms",
    animationDelay: "500ms",
    animationFillMode: "both",
  },
  rule: {
    flex: 1,
    height: "2px",
    borderRadius: "999px",
    backgroundImage:
      "linear-gradient(90deg, transparent, rgba(206, 220, 0, 0.7), transparent)",
  },
  label: {
    color: crossbeam.colorLime,
    fontSize: "0.75rem",
    fontWeight: 800,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
});
