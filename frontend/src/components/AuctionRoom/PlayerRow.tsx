import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { PLAYER_ROLE_LABELS } from "../../shared/const/player.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Player } from "../../shared/types/player.types";
import { styles } from "./PlayerRow.styles";

/** The props for {@link PlayerRow}. */
type PlayerRowProps = {
  /** The player's name, or the player a bid was for. */
  readonly name: string;
  /** The player's role, left out where it is not known, as in the bid log. */
  readonly role?: Player["role"];
  /** Extra words after the role, such as who bought the player. */
  readonly detail?: string;
  /** What the amount is, said to a screen reader before the figure, such as "Sold for". */
  readonly amountLabel: string;
  /** The amount, already formatted. */
  readonly amount: string;
};

/**
 * One player in a list: name, role in words, and a price. The price's label is
 * visually hidden, so a screen reader hears what the figure means.
 *
 * @param props - The name, the role, the detail line, the amount and its label.
 * @returns A list item.
 */
export function PlayerRow({
  name,
  role,
  detail,
  amountLabel,
  amount,
}: PlayerRowProps) {
  return (
    <li {...stylex.props(styles.row)}>
      <span {...stylex.props(styles.main)}>
        <strong {...stylex.props(styles.name)}>{name}</strong>
        <span {...stylex.props(styles.detail)}>
          {[role ? PLAYER_ROLE_LABELS[role] : null, detail]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
      <span {...stylex.props(styles.amount)}>
        <span {...stylex.props(visuallyHidden.hidden)}>{amountLabel} </span>
        {amount}
      </span>
    </li>
  );
}

/** The props for {@link PlayerList}. */
type PlayerListProps = {
  /** Names the list for a screen reader. */
  readonly label: string;
  /** What to say when there are no rows. */
  readonly empty: string;
  /** The rows. An empty array shows the empty line. */
  readonly children: ReactNode[];
};

/**
 * A list of {@link PlayerRow}s, or a line when it is empty. It does not scroll
 * itself: the drawer around it does.
 *
 * @param props - The label, the empty line and the rows.
 * @returns The list, or the empty line.
 */
export function PlayerList({ label, empty, children }: PlayerListProps) {
  if (children.length === 0) {
    return <p {...stylex.props(styles.empty)}>{empty}</p>;
  }
  return (
    <ol aria-label={label} {...stylex.props(styles.list)}>
      {children}
    </ol>
  );
}
