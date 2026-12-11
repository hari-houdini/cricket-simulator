import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import {
  PLAYER_GROUP_LABELS,
  PLAYER_GROUP_MARKS,
} from "../../shared/const/squad-composition.const";
import {
  type GroupProgress,
  type PlayerGroup,
  type RuleSubject,
  squadCounts,
  squadProgress,
  squadZones,
} from "../../shared/utils/squad-composition";
import { styles } from "./SquadRules.styles";

/** The tint style for each group's filled slot. */
const GROUP_TINT = {
  overseas: styles.overseas,
  "indian-capped": styles.indianCapped,
  uncapped: styles.uncapped,
} as const satisfies Record<PlayerGroup, unknown>;

/** The props for {@link SquadZones}. */
type SquadZonesProps = {
  /** The squad to measure. */
  readonly squad: readonly RuleSubject[];
};

/**
 * Says where a group stands in words, so the slot colours are never the only
 * signal.
 *
 * @param group - The group's progress.
 * @returns "N of range · state".
 */
function groupSentence(group: GroupProgress): string {
  const range =
    group.min === 0 ? `at most ${group.max}` : `${group.min} to ${group.max}`;
  let state: string;
  if (group.atCap) {
    state = "at the cap, locked";
  } else if (group.have < group.min) {
    state = `needs ${group.min - group.have} more`;
  } else if (group.min === 0) {
    state = `${group.max - group.have} left`;
  } else {
    state = "in range";
  }
  return `${group.have} of ${range} · ${state}`;
}

/**
 * Where the squad's players come from, as three zones of slots: nine places
 * reserved for Indian players (5 capped, 4 uncapped) and six open places.
 * Overseas players can only use the open zone, so the cap of 6 reads as that
 * zone filling up. An Indian player beyond a minimum also sits in the open
 * zone. A group at its cap is marked in words and with a yellow edge.
 *
 * @param props.squad - The squad to measure.
 * @returns The three zones.
 */
export function SquadZones({ squad }: SquadZonesProps) {
  const progress = squadProgress(squad);
  const zones = squadZones(squadCounts(squad).groups);
  const by = (group: PlayerGroup) =>
    progress.groups.find((item) => item.group === group);
  const overseas = by("overseas");
  const capped = by("indian-capped");
  const uncapped = by("uncapped");
  if (!overseas || !capped || !uncapped) {
    return null;
  }
  const cards = [
    {
      key: "indian-capped",
      title: PLAYER_GROUP_LABELS["indian-capped"],
      text: groupSentence(capped),
      slots: zones.indianCapped,
      locked: capped.atCap,
    },
    {
      key: "uncapped",
      title: PLAYER_GROUP_LABELS.uncapped,
      text: groupSentence(uncapped),
      slots: zones.uncapped,
      locked: uncapped.atCap,
    },
    {
      key: "open",
      title: "Open places",
      text: `Overseas ${groupSentence(overseas)}. Extra Indian players also sit here.`,
      slots: zones.open,
      locked: overseas.atCap,
    },
  ];
  return (
    <ul aria-label="Squad zones" {...stylex.props(styles.list)}>
      {cards.map((card, cardIndex) => (
        <li
          key={card.key}
          style={{ "--i": cardIndex } as CSSProperties}
          {...stylex.props(styles.zone, card.locked && styles.zoneLocked)}
        >
          <span {...stylex.props(styles.zoneTitle)}>
            <span {...stylex.props(styles.name)}>{card.title}</span>
            <span
              {...stylex.props(styles.state, card.locked && styles.stateLocked)}
            >
              {card.text}
            </span>
          </span>
          <span aria-hidden="true" {...stylex.props(styles.slots)}>
            {card.slots.map((group, index) => (
              <i
                // Zones have a fixed length, so the index is a stable key.
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length zone
                key={index}
                style={{ "--i": cardIndex * 6 + index } as CSSProperties}
                {...stylex.props(
                  styles.slot,
                  group !== null && styles.slotOn,
                  group !== null && GROUP_TINT[group],
                  group === "overseas" && card.locked && styles.slotLocked,
                )}
              >
                {group === null ? "" : PLAYER_GROUP_MARKS[group]}
              </i>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}
