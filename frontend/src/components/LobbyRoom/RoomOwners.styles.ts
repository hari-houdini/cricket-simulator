import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";
import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

/**
 * The owners in the rail, as the same team-tinted tiles the auction shows. Every row is one
 * height, so a row with an Admin and a You tag is as tall as one with none.
 */
export const styles = stylex.create({
  heading: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.125rem",
    fontWeight: tokens.fontWeightBold,
  },
  list: {
    display: "grid",
    gap: "10px",
    margin: 0,
    marginTop: tokens.spaceSm,
    padding: 0,
    listStyle: "none",
  },
  row: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: "12px",
    boxSizing: "border-box",
    minHeight: "4.75rem",
    padding: "12px 14px",
    overflow: "hidden",
    borderRadius: stage.radiusSm,
    backgroundColor: stage.surface,
    backgroundImage:
      "linear-gradient(155deg, rgba(var(--team-rgb), 0.3), rgba(var(--team-rgb), 0.06) 62%)",
    boxShadow: stage.raisedSm,
    color: stage.ink,
    fontFamily: "var(--font-red-hat-text), system-ui, sans-serif",
    animationName: { default: rise, [media.still]: "none" },
    animationDuration: "550ms",
    animationFillMode: "both",
    animationTimingFunction: stage.easeOut,
  },
  /** An owner with no franchise yet: no team colour, and pressed in like an empty seat. */
  empty: {
    backgroundImage: "none",
    backgroundColor: stage.ground,
    boxShadow: stage.inset,
  },
  delay: (index: number) => ({ animationDelay: `${index * 60}ms` }),
  you: {
    boxShadow: `${stage.raisedSm}, 0 0 0 1px rgba(var(--team-rgb), 0.75)`,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "2.75rem",
    paddingBlock: "0.25rem",
    paddingInline: "0.5rem",
    borderRadius: "999px",
    backgroundColor: "var(--team)",
    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.18) inset",
    color: stage.inkOnTeam,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "0.75rem",
    fontWeight: 800,
    letterSpacing: "0.04em",
    lineHeight: 1,
  },
  seat: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "2.75rem",
    paddingBlock: "0.25rem",
    paddingInline: "0.5rem",
    borderColor: "rgba(255, 255, 255, 0.28)",
    borderRadius: "999px",
    borderStyle: "dashed",
    borderWidth: "1px",
    color: stage.inkMuted,
    fontSize: "0.75rem",
    lineHeight: 1,
  },
  main: { display: "grid", gap: "3px", minWidth: 0 },
  name: {
    overflow: "hidden",
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontWeight: 800,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  franchise: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    color: stage.inkMuted,
    fontSize: "0.8125rem",
  },
  locked: { color: stage.ink },
  tags: {
    display: "grid",
    justifyItems: "end",
    gap: "4px",
  },
  tag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    paddingBlock: "0.1875rem",
    paddingInline: "0.5rem",
    borderColor: "rgba(255, 255, 255, 0.4)",
    borderRadius: "999px",
    borderStyle: "solid",
    borderWidth: "1px",
    color: stage.ink,
    fontSize: "0.6875rem",
    fontWeight: 700,
    letterSpacing: "0.06em",
    lineHeight: 1.2,
    textTransform: "uppercase",
  },
});
