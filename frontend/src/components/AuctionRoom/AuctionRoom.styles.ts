import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

/** The auction room's layout: a board on top, then the lot beside the owners. */
export const styles = stylex.create({
  room: { display: "grid", gap: "16px" },
  head: { display: "grid", gap: "4px" },
  kicker: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightBold,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  title: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.5rem, 6vw, 2.25rem)",
    fontWeight: 800,
    lineHeight: 1.1,
    overflowWrap: "anywhere",
  },
  board: {
    display: "grid",
    gap: "14px",
    boxSizing: "border-box",
    padding: "16px",
    borderColor: crossbeam.colorCardEdge,
    borderRadius: crossbeam.radiusCard,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientCard,
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "700ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  columns: {
    display: "grid",
    gap: "16px",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 900px)": "minmax(0, 1.4fr) minmax(0, 1fr)",
    },
    alignItems: "start",
  },
  stage: { display: "grid", gap: "16px", minWidth: 0 },
});
