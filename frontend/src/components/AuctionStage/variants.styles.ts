import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(18px)" },
  to: { opacity: 1, transform: "translateY(0)" },
});

/** The pieces every variation shares. */
export const common = stylex.create({
  stack: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "clamp(14px, 2.4vw, 22px)",
  },
  headRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "12px 16px",
  },
  tools: { display: "flex", flexWrap: "wrap", gap: "10px" },
  glassPad: { padding: "clamp(16px, 3.4vw, 28px)" },
  /** The entrance every main block shares: it rises once. Motion off, it is simply there. */
  enter: {
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "640ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  delay: (ms: number) => ({ animationDelay: `${ms}ms` }),
});

/** The locked layout, Crown: one wide lot tile with the dial on one side and the facts on the other. */
export const crownStyles = stylex.create({
  lot: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.wide]: "auto minmax(0, 1fr)",
    },
    alignItems: "center",
    justifyItems: { default: "center", [media.wide]: "stretch" },
    gap: "clamp(16px, 4vw, 40px)",
    padding: "clamp(16px, 3.4vw, 32px)",
    backgroundImage: `${stage.glassFill}, radial-gradient(70% 120% at 0% 50%, rgba(var(--team-rgb), 0.24), transparent 65%)`,
  },
  facts: { display: "grid", gap: "18px", minWidth: 0, width: "100%" },
  baseRow: {
    margin: 0,
    color: stage.inkMuted,
    fontSize: "0.9375rem",
  },
  baseValue: { color: stage.ink, fontWeight: 700 },
  band: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      [media.wide]: "minmax(0, 1fr) auto",
    },
    alignItems: "start",
    gap: "12px",
  },
});
