import * as stylex from "@stylexjs/stylex";

import { crossbeam } from "./tokens.stylex";

/**
 * The Crossbeam night ground as a standalone style. The page shells set it on
 * themselves; Storybook uses this so each story sits on the same ground.
 */
export const crossbeamGround = stylex.create({
  ground: {
    minHeight: "100vh",
    backgroundColor: crossbeam.colorGround,
    backgroundImage: crossbeam.gradientPage,
  },
});
