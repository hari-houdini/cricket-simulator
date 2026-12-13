import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import { STAGE_DEFAULT_ACCENT } from "../../shared/const/team-accent.const";
import type { Owner } from "../../shared/types/lobby.types";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { teamStyle } from "../../shared/utils/team-style";
import { KNOCKOUT_PLACES } from "./KnockoutResults.const";
import { styles } from "./KnockoutResults.styles";
import type { KnockoutPlaces } from "./KnockoutResults.types";

/** The block's own wash is the neutral lime, so no one franchise tints the others' tiles. */
const BLOCK_STYLE = {
  "--team": STAGE_DEFAULT_ACCENT.hex,
  "--team-rgb": STAGE_DEFAULT_ACCENT.rgb,
} as CSSProperties;

/** The props for {@link KnockoutResults}. */
type KnockoutResultsProps = {
  /** The four franchises the knockout placed. */
  readonly places: KnockoutPlaces;
  /** The lobby's owners, so a franchise an owner holds shows their name. */
  readonly owners: readonly Owner[];
};

/**
 * The knockout's four places as owner-style tiles stepping down a stair: the winner, the runner-up, third and fourth.
 * Each tile wears its franchise's colour, says its place and how its season ended in words, and
 * names the owner or "System squad". The block is frosted glass washed in neutral lime.
 * Motion is transform and opacity only, and off under reduced motion.
 *
 * @param props - The places and the owners.
 * @returns A section with an ordered list.
 */
export function KnockoutResults({ places, owners }: KnockoutResultsProps) {
  return (
    <section
      aria-labelledby="knockout-title"
      style={BLOCK_STYLE}
      {...stylex.props(styles.block)}
    >
      <h2 id="knockout-title" {...stylex.props(styles.title)}>
        The knockout
      </h2>
      <ol {...stylex.props(styles.list, styles.stair)}>
        {KNOCKOUT_PLACES.map((entry, index) => {
          const franchiseId = places[entry.key];
          const owner = owners.find(
            (candidate) => candidate.franchiseId === franchiseId,
          );
          const winner = entry.rank === 1;
          // The step's indent is a dynamic style, so the team colour is merged into it rather
          // than set beside it, or the later one would replace the earlier.
          const itemProps = stylex.props(
            styles.item,
            styles.delay(index),
            styles.step(index),
          );
          return (
            <li
              key={entry.key}
              {...itemProps}
              style={{ ...itemProps.style, ...teamStyle(franchiseId) }}
            >
              <div
                {...stylex.props(
                  styles.tile,
                  winner && styles.tileWinner,
                  styles.tileRow,
                )}
              >
                <span aria-hidden="true" {...stylex.props(styles.watermark)}>
                  {franchiseAbbreviation(franchiseId)}
                </span>
                {winner ? (
                  <>
                    <span aria-hidden="true" {...stylex.props(styles.halo)} />
                    <span aria-hidden="true" {...stylex.props(styles.sheen)} />
                  </>
                ) : null}
                <span {...stylex.props(styles.top)}>
                  <span {...stylex.props(styles.pill)}>{entry.place}</span>
                  <span {...stylex.props(styles.name)}>
                    {franchiseName(franchiseId)}
                  </span>
                </span>
                <span {...stylex.props(styles.bottom)}>
                  <span {...stylex.props(styles.how)}>{entry.how}</span>
                  <span {...stylex.props(styles.owner)}>
                    {owner ? owner.displayName : "System squad"}
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
