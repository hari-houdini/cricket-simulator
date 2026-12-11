import * as stylex from "@stylexjs/stylex";

import { MAX_OWNERS } from "../../shared/const/lobby.const";
import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

const pop = stylex.keyframes({
  from: { opacity: 0, transform: "scale(0.4)" },
  to: { opacity: 1, transform: "scale(1)" },
});

/** The seats in the count row: one dot per owner place. */
export const SEAT_COUNT = MAX_OWNERS;

/**
 * The waiting room: a sticky rail with the lobby's name, count, code, people
 * and owners beside a stage with the franchise picker and the lock and start
 * actions. One column on a phone.
 */
export const styles = stylex.create({
  room: {
    display: "grid",
    gap: "1.125rem",
    width: "100%",
    maxWidth: crossbeam.widthRoom,
    marginInline: "auto",
    alignItems: "start",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 900px)": `${crossbeam.widthRail} minmax(0, 1fr)`,
    },
    columnGap: { "@media (min-width: 900px)": "1.5rem" },
  },
  panel: {
    borderColor: crossbeam.colorCardEdge,
    borderRadius: crossbeam.radiusCard,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientCard,
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "700ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  rail: {
    display: "grid",
    gap: "1.375rem",
    alignContent: "start",
    paddingBlock: "1.375rem",
    paddingInline: "1.125rem",
    position: { default: "static", "@media (min-width: 900px)": "sticky" },
    top: { "@media (min-width: 900px)": "1rem" },
  },
  stage: { display: "grid", gap: "1.125rem", minWidth: 0 },
  picker: {
    paddingBlock: "1.25rem",
    paddingInline: "1.125rem",
    animationDelay: "120ms",
  },
  actions: {
    display: "grid",
    gap: "1rem",
    padding: "1.125rem",
    animationDelay: "200ms",
  },
  title: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.625rem, 6vw, 2.25rem)",
    fontWeight: 800,
    letterSpacing: "-0.01em",
    lineHeight: 1.12,
    overflowWrap: "anywhere",
  },
  count: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "0.625rem 0.875rem",
    margin: 0,
    marginTop: "0.75rem",
  },
  seats: { display: "flex", flexWrap: "wrap", gap: "6px" },
  seat: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowDot,
  },
  seatFilled: {
    backgroundColor: crossbeam.colorLime,
    boxShadow: "0 0 0 1px rgba(206, 220, 0, 0.35)",
    animationName: {
      default: pop,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "500ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  seatDelay: (index: number) => ({ animationDelay: `${index * 50}ms` }),
  countText: {
    color: crossbeam.colorChalk,
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: tokens.fontWeightSemibold,
  },
  who: { display: "flex", flexWrap: "wrap", gap: "0.5rem 1.375rem", margin: 0 },
  whoLabel: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightMedium,
  },
  whoValue: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    margin: 0,
    fontWeight: tokens.fontWeightBold,
  },
  role: {
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightSemibold,
  },
  status: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontSize: crossbeam.fontSizeLabel,
  },
  note: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    width: "100%",
    minHeight: crossbeam.heightTab,
    paddingInline: "1.25rem",
    borderColor: crossbeam.colorHairline,
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: crossbeam.colorTurf,
    boxShadow: crossbeam.shadowTile,
    color: crossbeam.colorChalk,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: tokens.fontWeightBold,
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "3px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
    transitionProperty: "background-color, border-color, color",
    transitionDuration: tokens.durationDefault,
  },
  primary: {
    backgroundImage: crossbeam.gradientSubmit,
    borderColor: "transparent",
    color: crossbeam.colorLimeInk,
    boxShadow: crossbeam.shadowSubmit,
  },
  locked: {
    backgroundColor: crossbeam.colorStatus,
    backgroundImage: "none",
    borderColor: crossbeam.colorStatusEdge,
    boxShadow: "none",
    color: crossbeam.colorLime,
  },
  unavailable: {
    backgroundColor: crossbeam.colorRockerWell,
    backgroundImage: "none",
    borderColor: crossbeam.colorHairline,
    boxShadow: "none",
    color: crossbeam.colorChalkMuted,
    cursor: "not-allowed",
  },
  form: { display: "grid", gap: "0.875rem" },
  label: {
    color: crossbeam.colorChalk,
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: tokens.fontWeightSemibold,
  },
  input: {
    boxSizing: "border-box",
    width: "100%",
    height: crossbeam.heightInput,
    paddingInline: "1rem",
    borderColor: crossbeam.colorInputEdge,
    borderRadius: crossbeam.radiusControl,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: crossbeam.colorInput,
    boxShadow: crossbeam.shadowInput,
    color: crossbeam.colorChalk,
    fontFamily: "inherit",
    fontSize: "1rem",
    outlineColor: crossbeam.colorGulf,
    outlineOffset: "2px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: tokens.widthFocusRing,
  },
});
