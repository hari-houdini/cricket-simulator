import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const draw = stylex.keyframes({ to: { strokeDashoffset: 0 } });
const fade = stylex.keyframes({ from: { opacity: 0 } });
const place = stylex.keyframes({
  from: { opacity: 0, transform: "scale(0.2)" },
});
const fly = stylex.keyframes({
  "0%": { opacity: 0, strokeDashoffset: 0.35 },
  "20%": { opacity: 1 },
  "75%": { opacity: 1, strokeDashoffset: -0.65 },
  "100%": { opacity: 0, strokeDashoffset: -0.65 },
});

const still = "@media (prefers-reduced-motion: reduce)";

/**
 * The field-plan background for the error pages: a tactical diagram of the
 * ground. Lines draw in, eleven fielders appear, and a lime ball path flies out
 * once. All of it is over in under five seconds. With reduced motion the
 * finished diagram shows at once.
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
  svg: { display: "block", width: "100%", height: "100%" },
  line: {
    fill: "none",
    stroke: crossbeam.colorFieldLine,
    strokeWidth: 2,
    strokeDasharray: { default: 1, [still]: "none" },
    strokeDashoffset: { default: 1, [still]: 0 },
    animationName: { default: draw, [still]: "none" },
    animationDuration: "2400ms",
    animationFillMode: "forwards",
    animationTimingFunction: tokens.easingOut,
  },
  dashed: {
    strokeDasharray: "0.006 0.006",
    strokeDashoffset: 0,
    animationName: { default: fade, [still]: "none" },
    animationDelay: "600ms",
    animationDuration: "1800ms",
    animationFillMode: "backwards",
  },
  crease: {
    stroke: crossbeam.colorFieldCrease,
    animationDelay: "1000ms",
  },
  pitch: { fill: crossbeam.colorFieldPitch },
  fielder: {
    fill: crossbeam.colorFieldFielder,
    transformBox: "fill-box",
    transformOrigin: "center",
    animationName: { default: place, [still]: "none" },
    animationDuration: "800ms",
    animationFillMode: "backwards",
    animationTimingFunction: tokens.easingOut,
  },
  lead: { fill: crossbeam.colorFieldLead },
  delay: (index: number) => ({ animationDelay: `${900 + index * 90}ms` }),
  ball: {
    fill: "none",
    stroke: crossbeam.colorFieldBall,
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeDasharray: "0.35 1",
    strokeDashoffset: 0.35,
    opacity: 0,
    animationName: { default: fly, [still]: "none" },
    animationDelay: "2600ms",
    animationDuration: "2000ms",
    animationFillMode: "forwards",
    animationTimingFunction: tokens.easingInOut,
  },
  edge: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundImage: crossbeam.gradientFieldEdge,
  },
});
