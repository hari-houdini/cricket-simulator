import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const swing = stylex.keyframes({
  "0%, 38%": { transform: "rotate(40deg)" },
  "52%": { transform: "rotate(0deg)" },
  "60%": { transform: "rotate(9deg)" },
  "68%, 100%": { transform: "rotate(0deg)" },
});

const ring = stylex.keyframes({
  "0%": { opacity: 0.7, transform: "scale(0.3)" },
  "100%": { opacity: 0, transform: "scale(2.6)" },
});

const thud = stylex.keyframes({
  "0%": { transform: "translateY(0)" },
  "40%": { transform: "translateY(3px)" },
  "100%": { transform: "translateY(0)" },
});

const stamp = stylex.keyframes({
  from: { opacity: 0, transform: "rotate(8deg) scale(2)" },
  to: { opacity: 1, transform: "rotate(8deg) scale(1)" },
});
/** Turns an animation off for people who ask for reduced motion. */
const still = "@media (prefers-reduced-motion: reduce)";

/** The gavel that strikes its block, for the auction-ended screen. */
export const styles = stylex.create({
  art: { position: "relative", width: "min(100%, 15rem)" },
  svg: { display: "block", width: "100%", height: "auto", overflow: "visible" },
  gavel: {
    transformOrigin: "170px 40px",
    animationName: { default: swing, [still]: "none" },
    animationDuration: "1600ms",
    animationDelay: "400ms",
    animationFillMode: "both",
    animationTimingFunction: "cubic-bezier(0.5, 0, 0.2, 1)",
  },
  ring: {
    transformOrigin: "68px 84px",
    opacity: 0,
    animationName: { default: ring, [still]: "none" },
    animationDuration: "1100ms",
    animationDelay: "1050ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  ringLate: { animationDelay: "1200ms" },
  block: {
    animationName: { default: thud, [still]: "none" },
    animationDuration: "500ms",
    animationDelay: "1050ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  sold: {
    position: "absolute",
    right: 0,
    top: "6px",
    paddingBlock: "4px",
    paddingInline: "12px",
    borderColor: crossbeam.colorLime,
    borderRadius: "8px",
    borderStyle: "solid",
    borderWidth: "2px",
    color: crossbeam.colorLime,
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: 800,
    letterSpacing: "0.14em",
    transform: "rotate(8deg)",
    animationName: { default: stamp, [still]: "none" },
    animationDuration: "500ms",
    animationDelay: "1100ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
});
