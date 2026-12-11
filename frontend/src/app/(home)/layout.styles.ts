import * as stylex from "@stylexjs/stylex";

import { crossbeam } from "../../shared/const/tokens.stylex";

/**
 * The Crossbeam shell: masthead, main and footer stacked over the night ground,
 * with the floodlit scene fixed behind them.
 */
export const styles = stylex.create({
  /**
   * Fills the page below the body. Masthead and footer take their own height
   * and main takes the rest. `overflow-x: clip` keeps the beams, which reach
   * past the edges, from adding a sideways scroll.
   */
  shell: {
    display: "grid",
    flex: 1,
    gridTemplateRows: "auto 1fr auto",
    minHeight: "100dvh",
    overflowX: "clip",
    backgroundColor: crossbeam.colorGround,
    backgroundImage: crossbeam.gradientPage,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontText,
    lineHeight: 1.5,
    caretColor: crossbeam.colorLime,
  },
});
