import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";
import { crossbeam } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(18px) scale(0.97)" },
  to: { opacity: 1, transform: "none" },
});

const halo = stylex.keyframes({
  "0%, 100%": { opacity: 0.35, transform: "scale(1)" },
  "50%": { opacity: 0.95, transform: "scale(1.025)" },
});

const sweep = stylex.keyframes({
  "0%, 55%": { transform: "translateX(-130%) skewX(-18deg)" },
  "100%": { transform: "translateX(330%) skewX(-18deg)" },
});

const wide = "@media (min-width: 768px)";

/**
 * The knockout results: a glass block washed in the champion's colour, holding four owner-style
 * tiles. Each tile reads `--team` and `--team-rgb` from the inline style on its list item.
 */
export const styles = stylex.create({
  block: {
    position: "relative",
    isolation: "isolate",
    display: "grid",
    gap: "14px",
    boxSizing: "border-box",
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
    "::before": {
      content: '""',
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      zIndex: -1,
      borderRadius: "inherit",
      pointerEvents: "none",
      backgroundImage:
        "linear-gradient(155deg, rgba(var(--team-rgb), 0.28), rgba(var(--team-rgb), 0.04) 65%)",
    },
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.25rem",
    fontWeight: 800,
  },
  list: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: 0,
    listStyle: "none",
    gridTemplateColumns: "minmax(0, 1fr)",
  },
  item: {
    minWidth: 0,
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "640ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  delay: (index: number) => ({ animationDelay: `${180 + index * 120}ms` }),

  /* the stair: each lower place steps in */
  stair: { gap: "8px" },
  step: (index: number) => ({
    marginInlineStart: { default: 0, [wide]: `${index * 36}px` },
  }),

  /* the tile */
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
    isolation: "isolate",
    borderRadius: stage.radiusMd,
    backgroundColor: stage.surface,
    backgroundImage:
      "linear-gradient(155deg, rgba(var(--team-rgb), 0.55), rgba(var(--team-rgb), 0.14) 70%)",
    boxShadow: stage.raised,
    color: stage.ink,
  },
  tileRow: {
    minHeight: "5.5rem",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    alignContent: "center",
  },
  tileWinner: {
    boxShadow: `${stage.raised}, 0 0 0 3px var(--team), 0 0 32px rgba(var(--team-rgb), 0.4)`,
  },
  watermark: {
    position: "absolute",
    right: "-4px",
    top: "-14px",
    zIndex: -1,
    color: "rgba(var(--team-rgb), 0.2)",
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "4.75rem",
    fontWeight: 900,
    letterSpacing: "-0.04em",
    lineHeight: 1,
    pointerEvents: "none",
    userSelect: "none",
  },
  /** A ring that breathes round the winner's tile. */
  halo: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: -1,
    borderColor: "var(--team)",
    borderRadius: stage.radiusMd,
    borderStyle: "solid",
    borderWidth: "2px",
    pointerEvents: "none",
    animationName: { default: halo, [media.still]: "none" },
    animationDuration: "2.4s",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  },
  sheen: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: -1,
    width: "28%",
    pointerEvents: "none",
    backgroundImage:
      "linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.16), transparent)",
    animationName: { default: sweep, [media.still]: "none" },
    animationDuration: "4.2s",
    animationIterationCount: "infinite",
  },
  top: { display: "grid", gap: "8px", justifyItems: "start" },
  pill: {
    paddingBlock: "3px",
    paddingInline: "11px",
    borderRadius: "999px",
    backgroundColor: "var(--team)",
    color: stage.inkOnTeam,
    fontSize: "0.75rem",
    fontWeight: 900,
    letterSpacing: "0.04em",
  },
  name: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "1.0625rem",
    fontWeight: 800,
    lineHeight: 1.15,
    overflowWrap: "anywhere",
  },
  bottom: { display: "grid", gap: "2px" },
  how: { color: stage.ink, fontSize: "0.875rem", fontWeight: 700 },
  owner: { color: stage.inkMuted, fontSize: "0.8125rem" },
});
