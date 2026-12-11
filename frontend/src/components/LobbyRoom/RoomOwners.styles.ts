import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(14px)" },
});

/** The owners list in the rail. */
export const styles = stylex.create({
  heading: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1.125rem",
    fontWeight: tokens.fontWeightBold,
  },
  list: {
    display: "grid",
    gap: tokens.spaceSm,
    margin: 0,
    marginTop: tokens.spaceSm,
    padding: 0,
    listStyle: "none",
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    paddingBlock: "0.75rem",
    paddingInline: "0.875rem",
    borderColor: crossbeam.colorHairline,
    borderRadius: "16px",
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage: crossbeam.gradientTile,
    boxShadow: crossbeam.shadowTile,
    animationName: {
      default: rise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "550ms",
    animationFillMode: "both",
    animationTimingFunction: tokens.easingOut,
  },
  delay: (index: number) => ({ animationDelay: `${index * 60}ms` }),
  you: { borderColor: "rgba(156, 196, 232, 0.55)" },
  avatar: {
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowTileInset,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontWeight: 800,
  },
  admin: {
    boxShadow: `0 0 0 2px ${crossbeam.colorGiallo}`,
  },
  main: { display: "grid", gap: "2px", minWidth: 0 },
  top: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  name: { fontWeight: tokens.fontWeightBold, overflowWrap: "anywhere" },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    paddingBlock: "2px",
    paddingInline: "9px",
    borderRadius: "999px",
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightBold,
    lineHeight: 1.5,
  },
  adminBadge: {
    backgroundColor: crossbeam.colorGiallo,
    color: crossbeam.colorGialloInk,
  },
  youBadge: {
    backgroundColor: crossbeam.colorGulf,
    color: crossbeam.colorGulfInk,
  },
  franchise: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
  locked: { color: crossbeam.colorLime },
});
