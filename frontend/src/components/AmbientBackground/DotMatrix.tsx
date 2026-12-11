import * as stylex from "@stylexjs/stylex";

import { styles } from "./DotMatrix.styles";

/**
 * The page background for every screen: a dot-matrix scoreboard behind the
 * content. It is decorative, so it is hidden from assistive technology and takes
 * no pointer events. It sits at `z-index: -1`, so the shell that holds it must
 * form its own stacking context (`isolation: isolate`).
 *
 * The one sweep of light lasts under five seconds and then stops, so there is no
 * long-running motion to pause (WCAG 2.2.2). With reduced motion it is static.
 *
 * @returns The background layer.
 */
export function DotMatrix() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.layer)}>
      <div {...stylex.props(styles.fill, styles.dots)} />
      <div {...stylex.props(styles.fill, styles.litMask)}>
        <div {...stylex.props(styles.window)}>
          <div {...stylex.props(styles.lit)} />
        </div>
      </div>
      <div {...stylex.props(styles.fill, styles.edge)} />
    </div>
  );
}
