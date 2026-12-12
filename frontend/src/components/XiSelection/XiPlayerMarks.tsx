import * as stylex from "@stylexjs/stylex";

import { PLAYER_GROUP_LABELS } from "../../shared/const/squad-composition.const";
import type { Player } from "../../shared/types/player.types";
import { playerGroup } from "../../shared/utils/squad-composition";
import { ROLE_SHORT } from "./XiSelection.const";
import { styles } from "./XiSelection.styles";

/** The tint for each origin group. */
const GROUP_STYLE = {
  overseas: styles.markOverseas,
  "indian-capped": styles.markCapped,
  uncapped: styles.markUncapped,
} as const;

/**
 * A player's role and origin as two small marks. The full words are in the
 * accessible text, so the short codes are for sighted scanning only.
 *
 * @param props.player - The player to mark.
 * @returns The marks.
 */
export function XiPlayerMarks({ player }: { readonly player: Player }) {
  const group = playerGroup(player);
  return (
    <span {...stylex.props(styles.marks)}>
      <span aria-hidden="true" {...stylex.props(styles.mark)}>
        {ROLE_SHORT[player.role]}
      </span>
      <span
        aria-hidden="true"
        {...stylex.props(styles.mark, GROUP_STYLE[group])}
      >
        {PLAYER_GROUP_LABELS[group]}
      </span>
    </span>
  );
}
