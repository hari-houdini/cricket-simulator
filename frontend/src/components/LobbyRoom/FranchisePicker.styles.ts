import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

const stamp = stylex.keyframes({
  from: { opacity: 0, transform: "scale(1.8)" },
  to: { opacity: 1, transform: "scale(1)" },
});

/** The franchise radios: ten raised tiles that turn recessed when locked by someone else. */
export const styles = stylex.create({
  fieldset: { minWidth: 0, margin: 0, padding: 0, border: 0 },
  legend: {
    padding: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.125rem",
    fontWeight: tokens.fontWeightBold,
  },
  hint: {
    margin: 0,
    marginTop: "4px",
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
  grid: {
    display: "grid",
    gap: "0.75rem",
    marginTop: tokens.spaceMd,
    gridTemplateColumns: {
      default: "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 900px)": "repeat(3, minmax(0, 1fr))",
      "@media (min-width: 1180px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  cell: {
    position: "relative",
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "600ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  delay: (index: number) => ({ animationDelay: `${index * 45 + 250}ms` }),
  /** The radio covers its tile, invisible, so a click or a tap anywhere picks it. */
  input: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    margin: 0,
    opacity: 0,
    cursor: "pointer",
    zIndex: 1,
  },
  tile: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    gridTemplateAreas: '"abbr lock" "name name" "status status"',
    alignItems: "center",
    gap: "2px 8px",
    height: "100%",
    minHeight: "92px",
    boxSizing: "border-box",
    paddingBlock: "0.875rem 0.75rem",
    paddingInline: "0.875rem",
    borderColor: crossbeam.colorHairline,
    borderRadius: "18px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientTile,
    boxShadow: crossbeam.shadowTile,
    transitionProperty: "border-color, box-shadow, background-color",
    transitionDuration: tokens.durationDefault,
  },
  hoverable: { borderColor: { ":hover": "rgba(255, 255, 255, 0.16)" } },
  focused: {
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "3px",
    outlineStyle: "solid",
    outlineWidth: tokens.widthFocusRing,
  },
  picked: {
    borderColor: crossbeam.colorPapaya,
    boxShadow: `0 0 0 1px ${crossbeam.colorPapaya}`,
  },
  yours: {
    borderColor: crossbeam.colorLime,
    backgroundImage: crossbeam.gradientTileMine,
    boxShadow: `0 0 0 1px ${crossbeam.colorLime}`,
  },
  taken: {
    borderColor: "rgba(255, 255, 255, 0.04)",
    backgroundColor: crossbeam.colorTileTaken,
    backgroundImage: "none",
    boxShadow: crossbeam.shadowTileInset,
    cursor: "not-allowed",
  },
  abbr: {
    gridArea: "abbr",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.25rem",
    fontWeight: 800,
    letterSpacing: "0.02em",
  },
  dot: (color: string) => ({
    flexShrink: 0,
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: color,
    boxShadow: "0 0 0 1.5px rgba(255, 255, 255, 0.4)",
  }),
  name: {
    gridArea: "name",
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
    lineHeight: 1.3,
  },
  status: {
    gridArea: "status",
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightSemibold,
  },
  lockIcon: {
    gridArea: "lock",
    justifySelf: "end",
    animationName: {
      default: stamp,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "500ms",
    animationTimingFunction: tokens.easingOut,
  },
  pickedText: { color: crossbeam.colorPapaya },
  yoursText: { color: crossbeam.colorLime },
  muted: { color: crossbeam.colorChalkFaint },
});
