import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const pop = stylex.keyframes({
  from: { opacity: 0, transform: "scale(0.4)" },
  to: { opacity: 1, transform: "scale(1)" },
});

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(10px)" },
});

const still = "@media (prefers-reduced-motion: reduce)";
const wide = "@media (min-width: 640px)";

/**
 * The squad progress: a rack of role slots with the flex row, then three zones
 * of origin slots. Slots are 38px, so a thumb can read them and they never
 * shrink below a legible mark. Filled slots pop in one after another, and the
 * motion is off under reduced motion.
 */
export const styles = stylex.create({
  group: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: 0,
    border: 0,
  },
  heading: {
    margin: 0,
    marginTop: "6px",
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightBold,
  },
  hint: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
  },
  list: {
    display: "grid",
    gap: "10px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  row: {
    display: "grid",
    gridTemplateColumns: { default: "1fr", [wide]: "7.5rem 1fr" },
    gap: "10px",
    alignItems: "center",
  },
  label: { display: "grid" },
  name: {
    color: crossbeam.colorChalk,
    fontSize: "0.9375rem",
    fontWeight: tokens.fontWeightBold,
  },
  state: { color: crossbeam.colorChalkMuted, fontSize: crossbeam.fontSizeHint },
  stateLocked: { color: crossbeam.colorGiallo, fontWeight: 700 },
  slots: { display: "flex", flexWrap: "wrap", gap: "6px" },
  slot: {
    display: "grid",
    placeItems: "center",
    boxSizing: "border-box",
    width: "38px",
    height: "38px",
    borderColor: "rgba(255, 255, 255, 0.18)",
    borderRadius: "11px",
    borderStyle: "dashed",
    borderWidth: "2px",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: "inset 2px 2px 5px rgba(0, 0, 0, 0.6)",
    color: crossbeam.colorChalkFaint,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "0.6875rem",
    fontWeight: 800,
    letterSpacing: "0.03em",
  },
  slotFlex: {
    backgroundColor: "transparent",
    borderColor: "rgba(255, 255, 255, 0.28)",
    boxShadow: "none",
  },
  slotOn: {
    borderStyle: "solid",
    boxShadow: "3px 3px 8px rgba(0, 0, 0, 0.5)",
    animationName: { default: pop, [still]: "none" },
    animationDuration: "500ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "calc(var(--i, 0) * 40ms)",
  },
  slotLocked: { boxShadow: `0 0 0 2px ${crossbeam.colorGiallo}` },
  batter: {
    backgroundColor: crossbeam.colorGulf,
    borderColor: crossbeam.colorGulf,
    color: crossbeam.colorGulfInk,
  },
  wicketKeeper: {
    backgroundColor: crossbeam.colorGiallo,
    borderColor: crossbeam.colorGiallo,
    color: crossbeam.colorGialloInk,
  },
  allRounder: {
    backgroundColor: crossbeam.colorLime,
    borderColor: crossbeam.colorLime,
    color: crossbeam.colorLimeInk,
  },
  bowler: {
    backgroundColor: crossbeam.colorPapaya,
    borderColor: crossbeam.colorPapaya,
    color: crossbeam.colorPapayaInk,
  },
  overseas: {
    backgroundColor: crossbeam.colorPapaya,
    borderColor: crossbeam.colorPapaya,
    color: crossbeam.colorPapayaInk,
  },
  indianCapped: {
    backgroundColor: crossbeam.colorGulf,
    borderColor: crossbeam.colorGulf,
    color: crossbeam.colorGulfInk,
  },
  uncapped: {
    backgroundColor: crossbeam.colorLime,
    borderColor: crossbeam.colorLime,
    color: crossbeam.colorLimeInk,
  },
  zone: {
    display: "grid",
    gap: "8px",
    boxSizing: "border-box",
    padding: "12px",
    borderColor: crossbeam.colorHairline,
    borderRadius: "16px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    animationName: { default: rise, [still]: "none" },
    animationDuration: "500ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "calc(var(--i, 0) * 60ms)",
  },
  zoneLocked: { borderColor: crossbeam.colorGiallo },
  zoneTitle: { display: "grid" },
});
