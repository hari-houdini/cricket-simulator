import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import { PLAYER_ROLE_LABELS } from "../../shared/const/player.const";
import {
  FLEX_SLOTS,
  ROLE_MARKS,
} from "../../shared/const/squad-composition.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { PlayerRole } from "../../shared/types/player.types";
import {
  flexSlots,
  type RuleSubject,
  squadCounts,
  squadProgress,
} from "../../shared/utils/squad-composition";
import { styles } from "./SquadRules.styles";

/** The tint style for each role's filled slot. */
const ROLE_TINT = {
  batter: styles.batter,
  "wicket-keeper": styles.wicketKeeper,
  "all-rounder": styles.allRounder,
  bowler: styles.bowler,
} as const satisfies Record<PlayerRole, unknown>;

/** The props for {@link RoleRack}. */
type RoleRackProps = {
  /** The squad to measure. */
  readonly squad: readonly RuleSubject[];
};

/**
 * The squad as a rack of 15 slots. Each role has its reserved slots, solid when
 * filled and dashed while still owed, then a row of 4 flex slots that a player
 * beyond a role minimum fills. A role that can take no more is marked Locked in
 * words and with a yellow ring, so colour is never the only signal. The slots
 * are decoration, so each row says its state in text.
 *
 * @param props.squad - The squad to measure.
 * @returns The role rack.
 */
export function RoleRack({ squad }: RoleRackProps) {
  const progress = squadProgress(squad);
  const flex = flexSlots(squadCounts(squad).roles);
  let order = 0;
  return (
    <ul aria-label="Role slots" {...stylex.props(styles.list)}>
      {progress.roles.map((role) => {
        const owed = role.minimum - role.have;
        return (
          <li key={role.role} {...stylex.props(styles.row)}>
            <span {...stylex.props(styles.label)}>
              <span {...stylex.props(styles.name)}>
                {PLAYER_ROLE_LABELS[role.role]}
              </span>
              <span
                {...stylex.props(
                  styles.state,
                  role.locked && styles.stateLocked,
                )}
              >
                {role.have} of {role.minimum} ·{" "}
                {role.locked ? "Locked" : owed > 0 ? `Needs ${owed}` : "Met"}
              </span>
            </span>
            <span aria-hidden="true" {...stylex.props(styles.slots)}>
              {Array.from({ length: role.minimum }, (_, index) => {
                order += 1;
                const on = index < role.have;
                return (
                  <i
                    key={`${role.role}-${index}`}
                    style={{ "--i": order } as CSSProperties}
                    {...stylex.props(
                      styles.slot,
                      on && styles.slotOn,
                      on && ROLE_TINT[role.role],
                      on && role.locked && styles.slotLocked,
                    )}
                  >
                    {on ? ROLE_MARKS[role.role] : ""}
                  </i>
                );
              })}
            </span>
          </li>
        );
      })}
      <li {...stylex.props(styles.row)}>
        <span {...stylex.props(styles.label)}>
          <span {...stylex.props(styles.name)}>Flex</span>
          <span {...stylex.props(styles.state)}>
            {progress.flexUsed} of {FLEX_SLOTS} used · {progress.flexLeft} left
          </span>
        </span>
        <span aria-hidden="true" {...stylex.props(styles.slots)}>
          {flex.map((role, index) => {
            order += 1;
            return (
              <i
                // The slots never reorder, so the index is a stable key.
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed four slots
                key={index}
                style={{ "--i": order } as CSSProperties}
                {...stylex.props(
                  styles.slot,
                  styles.slotFlex,
                  role !== null && styles.slotOn,
                  role !== null && ROLE_TINT[role],
                )}
              >
                {role === null ? "" : ROLE_MARKS[role]}
              </i>
            );
          })}
        </span>
        <span {...stylex.props(visuallyHidden.hidden)}>
          Flex slots take any role.
        </span>
      </li>
    </ul>
  );
}
