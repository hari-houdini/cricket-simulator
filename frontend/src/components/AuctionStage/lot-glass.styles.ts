import * as stylex from "@stylexjs/stylex";

import { stage } from "../../shared/const/auction-stage.stylex";
import { crossbeam } from "../../shared/const/tokens.stylex";

/**
 * The block behind the lot dial: the lobby's frosted glass with a diagonal wash of the stage
 * accent behind its content. The accent is lime until someone bids, then the leader's colour,
 * because the wash reads `--team-rgb` from the stage root. The wash sits on a layer behind the
 * content, so the block never changes size and the text above never moves.
 */
export const lotGlass = stylex.create({
  panel: {
    position: "relative",
    isolation: "isolate",
    overflow: "hidden",
    borderColor: "rgba(206, 255, 230, 0.14)",
    borderRadius: crossbeam.radiusCard,
    borderStyle: "solid",
    borderWidth: "1px",
    backgroundImage:
      "linear-gradient(165deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.02))",
    boxShadow: crossbeam.shadowCard,
    backdropFilter: crossbeam.filterGlass,
    WebkitBackdropFilter: crossbeam.filterGlass,
    color: stage.ink,
    "::before": {
      content: '""',
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      zIndex: -1,
      pointerEvents: "none",
      backgroundImage:
        "linear-gradient(155deg, rgba(var(--team-rgb), 0.3), rgba(var(--team-rgb), 0.05) 65%)",
    },
  },
});
