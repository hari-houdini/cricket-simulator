import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";
import { crossbeam } from "../../shared/const/tokens.stylex";

const beat = stylex.keyframes({
  "0%": { transform: "scale(0.8)", opacity: 0.8 },
  "100%": { transform: "scale(2.6)", opacity: 0 },
});

export const styles = stylex.create({
  title: { display: "grid", gap: "6px", minWidth: 0 },
  center: { justifyItems: "center", textAlign: "center" },
  name: {
    margin: 0,
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
    fontSize: "clamp(1.5rem, 1.1rem + 2vw, 2.25rem)",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    lineHeight: 1.1,
    overflowWrap: "anywhere",
    textWrap: "balance",
  },
  meta: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "8px 12px",
    margin: 0,
    color: stage.inkMuted,
    fontSize: "0.875rem",
  },
  metaCenter: { justifyContent: "center" },
  live: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    color: stage.ink,
    fontWeight: 700,
  },
  dot: {
    position: "relative",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "var(--team)",
  },
  dotPing: {
    position: "absolute",
    left: 0,
    top: 0,
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "var(--team)",
    animationName: { default: beat, [media.still]: "none" },
    animationDuration: "1.8s",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-out",
  },
  dotOff: { backgroundColor: stage.inkMuted },
  /** The bid log wears the lobby's primary button: lime, with dark ink. */
  tool: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    minHeight: "48px",
    paddingInline: "1.25rem",
    borderColor: "transparent",
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientSubmit,
    boxShadow: {
      default: crossbeam.shadowSubmit,
      ":active": crossbeam.shadowSubmitPressed,
    },
    color: crossbeam.colorLimeInk,
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  toolWide: { justifyContent: "center", width: "100%" },
  toolOpen: { boxShadow: crossbeam.shadowSubmitPressed },
  toolBadge: {
    minWidth: "1.5rem",
    paddingInline: "6px",
    borderRadius: "999px",
    backgroundColor: "rgba(20, 24, 0, 0.16)",
    fontSize: "0.75rem",
    fontVariantNumeric: "tabular-nums",
    lineHeight: "1.5rem",
    textAlign: "center",
  },
});
