import * as stylex from "@stylexjs/stylex";

import { stage } from "./auction-stage.stylex";
import { media } from "./stage-media.stylex";

/**
 * The atoms every variation builds from. A surface is either raised (neumorphic, it stands off
 * the ground), inset (it is pressed into it) or glass (frosted, it floats above it).
 */
export const base = stylex.create({
  ring: {
    outlineColor: stage.ink,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
  },
  raised: {
    backgroundColor: stage.surface,
    borderRadius: stage.radiusMd,
    boxShadow: stage.raised,
    color: stage.ink,
  },
  raisedSm: {
    backgroundColor: stage.surface,
    borderRadius: stage.radiusSm,
    boxShadow: stage.raisedSm,
    color: stage.ink,
  },
  inset: {
    backgroundColor: stage.ground,
    borderRadius: stage.radiusSm,
    boxShadow: stage.inset,
  },
  glass: {
    backgroundColor: "rgba(20, 26, 38, 0.55)",
    backgroundImage: stage.glassFill,
    borderColor: stage.glassEdge,
    borderRadius: stage.radiusLg,
    borderStyle: "solid",
    borderWidth: "1px",
    boxShadow: stage.glassShadow,
    backdropFilter: stage.glassBlur,
    WebkitBackdropFilter: stage.glassBlur,
    color: stage.ink,
  },
  /** A button that is raised at rest and pressed in while held or open. */
  press: {
    cursor: "pointer",
    fontFamily: "inherit",
    transitionDuration: "260ms",
    transitionProperty: "box-shadow, transform, color, background-color",
    transitionTimingFunction: stage.easeOut,
    transform: {
      default: "none",
      ":active": "scale(0.985)",
      [media.still]: "none",
    },
  },
  /** The team colour as a small filled badge. Ink on the colour, never chalk. */
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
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
  /** A small outlined tag, for Admin, You and the like. Colour is never its only message. */
  tag: {
    display: "inline-flex",
    alignItems: "center",
    paddingBlock: "0.1875rem",
    paddingInline: "0.5rem",
    borderColor: "rgba(var(--team-rgb), 0.7)",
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
  num: {
    fontVariantNumeric: "tabular-nums",
    fontFeatureSettings: '"tnum"',
  },
  display: {
    fontFamily: "var(--font-red-hat-display), system-ui, sans-serif",
  },
});
