import * as stylex from "@stylexjs/stylex";

import { PLAYOFF_PLACES } from "../../shared/const/league.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { formatNetRunRate } from "../../shared/utils/standings";
import { teamAccent } from "../../shared/utils/team-accent";
import { styles } from "./FinalTable.styles";
import type { FinalTableProps } from "./FinalTable.types";

/**
 * The league's final table. The top four go to the playoffs, so each of them has a raised row, a
 * bar that grows in the team's colour, and a lime position. A light then sweeps a line under
 * fourth, and the six teams that are out fade and lose their colour. Position and "through" or
 * "out" are also said in words for screen readers, so colour and motion carry nothing alone. The
 * owner who holds a franchise is named on its row, and the viewer's own row is outlined.
 *
 * @param props - The table rows, the owners, and who is looking.
 * @returns A card with the table.
 */
export function FinalTable({ standings, owners, viewerId }: FinalTableProps) {
  const best = Math.max(1, ...standings.map((standing) => standing.points));
  return (
    <div {...stylex.props(styles.card)}>
      <table {...stylex.props(styles.table)}>
        <caption {...stylex.props(visuallyHidden.hidden)}>
          Final league table. The top {PLAYOFF_PLACES} teams qualify for the
          playoffs.
        </caption>
        <thead>
          <tr>
            <th scope="col" {...stylex.props(styles.head, styles.headLeft)}>
              Pos
            </th>
            <th scope="col" {...stylex.props(styles.head, styles.headLeft)}>
              Team
            </th>
            <th scope="col" {...stylex.props(styles.head)}>
              <abbr title="Won" {...stylex.props(styles.headAbbr)}>
                W
              </abbr>
            </th>
            <th scope="col" {...stylex.props(styles.head)}>
              <abbr title="Lost" {...stylex.props(styles.headAbbr)}>
                L
              </abbr>
            </th>
            <th scope="col" {...stylex.props(styles.head)}>
              <abbr title="Points" {...stylex.props(styles.headAbbr)}>
                Pts
              </abbr>
            </th>
            <th scope="col" {...stylex.props(styles.head)}>
              <abbr title="Net run rate" {...stylex.props(styles.headAbbr)}>
                NRR
              </abbr>
            </th>
          </tr>
        </thead>
        <tbody>
          {standings.map((standing, index) => {
            const through = index < PLAYOFF_PLACES;
            const accent = teamAccent(standing.franchiseId);
            const owner = owners.find(
              (candidate) => candidate.franchiseId === standing.franchiseId,
            );
            const mine = owner?.guestId === viewerId;
            const own = (edge: "first" | "middle" | "last") =>
              mine
                ? edge === "first"
                  ? styles.ownFirst
                  : edge === "last"
                    ? styles.ownLast
                    : styles.ownMiddle
                : null;
            const cell = [
              styles.cell,
              through ? styles.cellIn : styles.cellOut,
            ];
            return [
              <tr
                key={standing.franchiseId}
                {...stylex.props(
                  styles.row,
                  through && styles.rowDelay(index),
                  !through && styles.rowOut,
                  !through && styles.rowOutDelay(index),
                )}
              >
                <td {...stylex.props(cell, styles.first, own("first"))}>
                  <span {...stylex.props(styles.pos, through && styles.posIn)}>
                    {index + 1}
                  </span>
                </td>
                <td {...stylex.props(cell, styles.teamCell, own("middle"))}>
                  <div {...stylex.props(styles.team)}>
                    <span {...stylex.props(styles.name)}>
                      <span
                        aria-hidden="true"
                        {...stylex.props(styles.dot(accent.hex))}
                      />
                      <span {...stylex.props(styles.abbr)}>
                        {franchiseAbbreviation(standing.franchiseId)}
                      </span>
                      <span {...stylex.props(styles.full)}>
                        {franchiseName(standing.franchiseId)}
                      </span>
                    </span>
                    {owner ? (
                      <span {...stylex.props(styles.tag(accent.hex))}>
                        {owner.displayName}
                        {mine ? " (you)" : ""}
                      </span>
                    ) : null}
                    <span {...stylex.props(visuallyHidden.hidden)}>
                      {through ? ", through to the playoffs" : ", season over"}
                    </span>
                    <span aria-hidden="true" {...stylex.props(styles.track)}>
                      <span
                        {...stylex.props(
                          styles.fill,
                          styles.fillPaint(
                            accent.hex,
                            Math.round((standing.points / best) * 100),
                            index,
                          ),
                          !through && styles.fillOut,
                        )}
                      />
                    </span>
                  </div>
                </td>
                <td {...stylex.props(cell, own("middle"))}>{standing.won}</td>
                <td {...stylex.props(cell, own("middle"))}>{standing.lost}</td>
                <td {...stylex.props(cell, own("middle"))}>
                  {standing.points}
                </td>
                <td {...stylex.props(cell, styles.last, own("last"))}>
                  {formatNetRunRate(standing.netRunRate)}
                </td>
              </tr>,
              index === PLAYOFF_PLACES - 1 ? (
                <tr key="playoff-line">
                  <td colSpan={6} {...stylex.props(styles.cutCell)}>
                    <div {...stylex.props(styles.cut)}>
                      <span aria-hidden="true" {...stylex.props(styles.rule)} />
                      <span {...stylex.props(styles.label)}>
                        Playoff line
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          : the top {PLAYOFF_PLACES} teams go through
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        {...stylex.props(styles.rule, styles.ruleRight)}
                      />
                      <span
                        aria-hidden="true"
                        {...stylex.props(styles.light)}
                      />
                    </div>
                  </td>
                </tr>
              ) : null,
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}
