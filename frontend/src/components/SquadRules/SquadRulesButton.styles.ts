import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const halo = stylex.keyframes({
  from: { opacity: 0.55, transform: "scale(1)" },
  to: { opacity: 0, transform: "scale(1.35)" },
});

const still = "@media (prefers-reduced-motion: reduce)";

/** The floating rules button and the text inside the rules panel. */
export const styles = stylex.create({
  fab: {
    position: "fixed",
    right: "max(16px, env(safe-area-inset-right, 0px))",
    bottom: "max(16px, env(safe-area-inset-bottom, 0px))",
    zIndex: 35,
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    boxSizing: "border-box",
    minHeight: "56px",
    paddingBlock: 0,
    paddingInline: "16px 20px",
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: "999px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: crossbeam.colorTurf,
    backgroundImage: "linear-gradient(145deg, #232830, #13161a)",
    boxShadow:
      "6px 6px 16px rgba(0, 0, 0, 0.5), -3px -3px 10px rgba(255, 255, 255, 0.03)",
    color: crossbeam.colorChalk,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: "0.9375rem",
    fontWeight: tokens.fontWeightBold,
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "4px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
    transitionDuration: tokens.durationDefault,
    transitionProperty: "transform, border-color, box-shadow",
    transform: { default: "none", ":hover": "translateY(-2px)" },
  },
  fabOpen: { borderColor: crossbeam.colorGulf },
  halo: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderColor: crossbeam.colorGulf,
    borderRadius: "999px",
    borderStyle: "solid",
    borderWidth: "2px",
    pointerEvents: "none",
    animationName: { default: halo, [still]: "none" },
    animationDelay: "1s",
    animationDuration: "2400ms",
    animationFillMode: "both",
    animationIterationCount: 2,
  },
  body: { display: "grid", gap: "12px" },
  intro: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: "0.9375rem",
  },
  heading: {
    margin: 0,
    marginTop: "6px",
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightBold,
  },
  rules: {
    display: "grid",
    gap: "6px",
    margin: 0,
    paddingLeft: "1.2rem",
    color: crossbeam.colorChalkMuted,
    fontSize: "0.9375rem",
  },
  strong: { color: crossbeam.colorChalk },
});
