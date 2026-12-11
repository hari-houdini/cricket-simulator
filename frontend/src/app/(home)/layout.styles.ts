import * as stylex from "@stylexjs/stylex";

import { crossbeam } from "../../shared/const/tokens.stylex";

/**
 * The Crossbeam shell: masthead, main and footer stacked over the night ground,
 * with the floodlit scene fixed behind them.
 */
export const styles = stylex.create({
  /**
   * Fills the page below the body: `flex: 1` in the body's column stretches it to the
   * full height, with no viewport units, which older browsers handle unevenly. Masthead and footer take their own height
   * and main takes the rest. `overflow-x: hidden` keeps the beams, which reach
   * past the edges, from adding a sideways scroll.
   */
  shell: {
    // A stacking context, so the background layer at z-index -1 stays above the
    // shell's own colour and below its content.
    isolation: "isolate",
    display: "grid",
    flex: 1,
    gridTemplateRows: "auto 1fr auto",
    overflowX: "hidden",
    backgroundColor: crossbeam.colorGround,
    backgroundImage: crossbeam.gradientPage,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontText,
    lineHeight: 1.5,
    caretColor: crossbeam.colorLime,
  },
});
