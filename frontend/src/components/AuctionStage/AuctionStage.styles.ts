import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { crossbeam } from "../../shared/const/tokens.stylex";

export const styles = stylex.create({
  /** The page ground. It is not clipped, so the dock can stick to the viewport inside it. */
  root: {
    position: "relative",
    isolation: "isolate",
    boxSizing: "border-box",
    width: "100%",
    maxWidth: "1024px",
    marginInline: "auto",
    padding: "clamp(14px, 3.2vw, 32px)",
    borderColor: crossbeam.colorCardEdge,
    borderRadius: crossbeam.radiusCard,
    borderStyle: "solid",
    borderWidth: "1px",
    /* The lobby room's own panel glass, so the two stages read as one product. */
    backgroundImage: crossbeam.gradientCard,
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    color: stage.ink,
    fontFamily: "var(--font-red-hat-text), system-ui, sans-serif",
    fontSize: "1rem",
    lineHeight: 1.5,
    // Browser surfaces take the palette too.
    accentColor: "var(--team)",
    caretColor: "var(--team)",
    scrollbarColor: "rgba(255,255,255,0.22) transparent",
    scrollbarWidth: "thin",
  },
  wrap: { marginInline: "auto", width: "100%", maxWidth: "1024px" },
});
