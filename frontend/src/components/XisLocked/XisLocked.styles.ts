import * as stylex from "@stylexjs/stylex";

import { tokens } from "../../shared/const/tokens.stylex";

const run = stylex.keyframes({
  from: { transform: "translateX(0)" },
  to: { transform: "translateX(128px)" },
});

const glow = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

/** Turns an animation off for people who ask for reduced motion. */
const still = "@media (prefers-reduced-motion: reduce)";

/** The overhead pitch for the XIs-locked screen: two batters run between the creases. */
export const styles = stylex.create({
  pitch: { width: "min(100%, 22rem)" },
  svg: { display: "block", width: "100%", height: "auto", overflow: "visible" },
  surface: {
    animationName: { default: glow, [still]: "none" },
    animationDuration: "1200ms",
    animationDelay: "200ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  batter: {
    animationName: { default: run, [still]: "none" },
    animationDuration: "2600ms",
    animationDelay: "400ms",
    animationDirection: "alternate",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  },
  batterOther: { animationDirection: "alternate-reverse" },
});
