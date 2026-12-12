import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const up = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(40px)" },
  to: { opacity: 1, transform: "translateY(0)" },
});

const side = stylex.keyframes({
  from: { opacity: 0, transform: "translateX(40px)" },
  to: { opacity: 1, transform: "translateX(0)" },
});

const fade = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

const still = "@media (prefers-reduced-motion: reduce)";
const wide = "@media (min-width: 900px)";

/**
 * The drawer: a bottom sheet on a phone and tablet, a side drawer from the
 * right at 900px and up. It sits outside the page's glass cards (it is
 * portalled), because `backdrop-filter` on an ancestor would trap `fixed`.
 */
export const styles = stylex.create({
  backdrop: {
    position: "fixed",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 30,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "rgba(0, 0, 0, 0.62)",
    cursor: "default",
    animationName: { default: fade, [still]: "none" },
    animationDuration: "300ms",
    animationFillMode: "both",
  },
  sheet: {
    position: "fixed",
    left: { default: 0, [wide]: "auto" },
    right: 0,
    top: { default: "auto", [wide]: 0 },
    bottom: 0,
    zIndex: 40,
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    width: { default: "auto", [wide]: "min(26rem, 92vw)" },
    maxHeight: { default: "86vh", [wide]: "none" },
    paddingTop: "10px",
    paddingInline: "18px",
    paddingBottom: "max(16px, env(safe-area-inset-bottom, 0px))",
    borderColor: crossbeam.colorCardEdge,
    borderRadius: { default: "24px 24px 0 0", [wide]: "24px 0 0 24px" },
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: "rgba(8, 19, 15, 0.97)",
    backgroundImage: crossbeam.gradientCard,
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    color: crossbeam.colorChalk,
    animationName: { default: up, [wide]: side, [still]: "none" },
    animationDuration: "450ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  grip: {
    display: { default: "block", [wide]: "none" },
    width: "40px",
    height: "4px",
    marginInline: "auto",
    marginBottom: "10px",
    borderRadius: "999px",
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
  head: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "12px",
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.1875rem",
    fontWeight: tokens.fontWeightBold,
    overflowWrap: "anywhere",
    outlineStyle: "none",
  },
  close: {
    flexShrink: 0,
    minHeight: "44px",
    paddingInline: "16px",
    borderColor: crossbeam.colorHairline,
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: crossbeam.colorTurf,
    color: crossbeam.colorChalk,
    cursor: "pointer",
    fontFamily: "inherit",
    fontWeight: tokens.fontWeightBold,
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
  },
  body: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    paddingBlock: "2px",
    borderRadius: "10px",
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "2px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
  },
  foot: {
    display: "grid",
    gap: "8px",
    paddingBlock: "12px 0",
    borderTopColor: crossbeam.colorHairline,
    borderTopStyle: "solid",
    borderTopWidth: "1px",
  },
});
