import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import { PLAYOFF_PLACES } from "../../shared/const/league.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { formatNetRunRate } from "../../shared/utils/standings";
import { teamStyle } from "../../shared/utils/team-style";
import { styles } from "./FinalTable.styles";
import type { FinalTableProps } from "./FinalTable.types";

/**
 * The league's final table as a ranked list of owner-style tiles. Each tile wears its own
 * franchise's colour, never the viewer's: a wash, the franchise code as a watermark, a pill for
 * the position, and the record (won, lost, points, net run rate) with a bar that grows to the
 * points. The top four are lit and a line under fourth marks the playoffs. The six that are out
 * lose their colour. Position and "through" or "out" are said in words, so colour and motion
 * carry nothing alone. The owner of a franchise is named on its tile, and the viewer's own tile
 * is ringed.
 *
 * @param props - The rows, the owners and who is looking.
 * @returns A glass block with an ordered list.
 */
export function FinalTable({ standings, owners, viewerId }: FinalTableProps) {
  const best = Math.max(1, ...standings.map((standing) => standing.points));
  return (
    <section
      aria-labelledby="final-table-title"
      {...stylex.props(styles.block)}
    >
      <h2 id="final-table-title" {...stylex.props(styles.title)}>
        Final table
      </h2>
      <p {...stylex.props(visuallyHidden.hidden)}>
        The top {PLAYOFF_PLACES} teams qualify for the playoffs.
      </p>
      <ol {...stylex.props(styles.list)}>
        {standings.map((standing, index) => {
          const through = index < PLAYOFF_PLACES;
          const owner = owners.find(
            (candidate) => candidate.franchiseId === standing.franchiseId,
          );
          const mine = owner?.guestId === viewerId;
          // The stagger delay is a dynamic style, so the team colour is merged into it.
          const rowProps = stylex.props(
            styles.row,
            styles.delay(index),
            !through && styles.out,
            mine && styles.mine,
          );
          return [
            <li
              key={standing.franchiseId}
              {...rowProps}
              style={
                {
                  ...rowProps.style,
                  ...teamStyle(standing.franchiseId),
                  "--fill": String(standing.points / best),
                } as CSSProperties
              }
            >
              <span aria-hidden="true" {...stylex.props(styles.watermark)}>
                {franchiseAbbreviation(standing.franchiseId)}
              </span>
              <span {...stylex.props(styles.pos)}>
                <span {...stylex.props(visuallyHidden.hidden)}>Position </span>
                {index + 1}
              </span>
              <span {...stylex.props(styles.main)}>
                <span {...stylex.props(styles.name)}>
                  {franchiseName(standing.franchiseId)}
                </span>
                <span {...stylex.props(styles.sub)}>
                  <span {...stylex.props(styles.status)}>
                    {through ? "Through" : "Out"}
                  </span>
                  {owner ? (
                    <span {...stylex.props(styles.owner)}>
                      {owner.displayName}
                      {mine ? " (you)" : ""}
                    </span>
                  ) : null}
                </span>
              </span>
              <dl {...stylex.props(styles.stats)}>
                <div {...stylex.props(styles.stat)}>
                  <dt {...stylex.props(styles.key)}>
                    <abbr title="Won" {...stylex.props(styles.abbr)}>
                      W
                    </abbr>
                  </dt>
                  <dd {...stylex.props(styles.value)}>{standing.won}</dd>
                </div>
                <div {...stylex.props(styles.stat)}>
                  <dt {...stylex.props(styles.key)}>
                    <abbr title="Lost" {...stylex.props(styles.abbr)}>
                      L
                    </abbr>
                  </dt>
                  <dd {...stylex.props(styles.value)}>{standing.lost}</dd>
                </div>
                <div {...stylex.props(styles.stat)}>
                  <dt {...stylex.props(styles.key)}>
                    <abbr title="Points" {...stylex.props(styles.abbr)}>
                      Pts
                    </abbr>
                  </dt>
                  <dd {...stylex.props(styles.value, styles.points)}>
                    {standing.points}
                  </dd>
                </div>
                <div {...stylex.props(styles.stat)}>
                  <dt {...stylex.props(styles.key)}>
                    <abbr title="Net run rate" {...stylex.props(styles.abbr)}>
                      NRR
                    </abbr>
                  </dt>
                  <dd {...stylex.props(styles.value)}>
                    {formatNetRunRate(standing.netRunRate)}
                  </dd>
                </div>
              </dl>
            </li>,
            index === PLAYOFF_PLACES - 1 ? (
              <li key="playoff-line" {...stylex.props(styles.cut)}>
                <span aria-hidden="true" {...stylex.props(styles.rule)} />
                <span {...stylex.props(styles.label)}>
                  Playoff line
                  <span {...stylex.props(visuallyHidden.hidden)}>
                    : the top {PLAYOFF_PLACES} teams go through
                  </span>
                </span>
                <span aria-hidden="true" {...stylex.props(styles.rule)} />
              </li>
            ) : null,
          ];
        })}
      </ol>
    </section>
  );
}
