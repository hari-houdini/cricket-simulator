import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const sweep = stylex.keyframes({
  from: { transform: "translateX(-50vw)" },
  to: { transform: "translateX(100vw)" },
});

const counter = stylex.keyframes({
  from: { transform: "translateX(50vw)" },
  to: { transform: "translateX(-100vw)" },
});

const still = "@media (prefers-reduced-motion: reduce)";

/**
 * The dot-matrix background: a scoreboard of pressed-in dimples. One band of
 * lime light sweeps across it, lighting the dots it passes, then the page rests.
 * The band is a masked window that moves, and the lit dots inside it move the
 * other way, so they stay fixed to the page while the window passes over them.
 * Everything animates `transform` only.
 */
export const styles = stylex.create({
  layer: {
    position: "fixed",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: -1,
    overflow: "hidden",
    pointerEvents: "none",
  },
  fill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  dots: {
    backgroundImage: crossbeam.gradientDot,
    backgroundSize: "22px 22px",
    maskImage: crossbeam.maskDots,
    WebkitMaskImage: crossbeam.maskDots,
  },
  window: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "50vw",
    maskImage: "linear-gradient(90deg, transparent, #000 50%, transparent)",
    WebkitMaskImage:
      "linear-gradient(90deg, transparent, #000 50%, transparent)",
    // Rests off screen, so reduced motion shows no stray band.
    transform: "translateX(-50vw)",
    animationName: { default: sweep, [still]: "none" },
    animationDelay: "800ms",
    animationDuration: "4200ms",
    animationFillMode: "forwards",
    animationTimingFunction: tokens.easingInOut,
  },
  lit: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "100vw",
    backgroundImage: crossbeam.gradientDotLit,
    backgroundSize: "22px 22px",
    transform: "translateX(50vw)",
    animationName: { default: counter, [still]: "none" },
    animationDelay: "800ms",
    animationDuration: "4200ms",
    animationFillMode: "forwards",
    animationTimingFunction: tokens.easingInOut,
  },
  litMask: {
    maskImage: crossbeam.maskDots,
    WebkitMaskImage: crossbeam.maskDots,
  },
  edge: { backgroundImage: crossbeam.gradientDotEdge },
});
