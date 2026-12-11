"use client";

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { TEAMS } from "../../shared/const/teams.const";
import type { Owner } from "../../shared/types/lobby.types";
import {
  type FranchiseTone,
  franchiseHolder,
  franchiseTone,
} from "../../shared/utils/lobby-room";
import { styles } from "./FranchisePicker.styles";
import { LockIcon } from "./RoomIcons";

/** The props for {@link FranchisePicker}. */
type FranchisePickerProps = {
  /** The lobby's owners. */
  readonly owners: readonly Owner[];
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** The viewer's unlocked choice, or null. */
  readonly selected: string | null;
  /** Called when the viewer chooses a free franchise. */
  readonly onSelect: (franchiseId: string) => void;
  /** Whether a request is in flight, which pauses choosing. */
  readonly pending: boolean;
};

/**
 * Whether the browser says focus should show a ring. `:focus-visible` is
 * missing from the oldest browsers in the target list, so they show the ring on
 * every focus instead.
 *
 * @param element - The focused element.
 * @returns True when the focus ring should show.
 */
function showsFocusRing(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

/**
 * The ten franchises as a radio group. A franchise another owner has locked is
 * disabled and says who holds it, with a lock icon. The viewer's own lock and
 * their unlocked choice each have their own look and their own words.
 *
 * @param props.owners - The lobby's owners.
 * @param props.guestId - The viewer's guest ID.
 * @param props.selected - The viewer's unlocked choice.
 * @param props.onSelect - Called when a free franchise is chosen.
 * @param props.pending - Whether a request is in flight.
 * @returns The franchise fieldset.
 */
export function FranchisePicker({
  owners,
  guestId,
  selected,
  onSelect,
  pending,
}: FranchisePickerProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const held = owners.find((owner) => owner.guestId === guestId)?.franchiseId;
  const current = selected ?? held ?? null;

  return (
    <fieldset {...stylex.props(styles.fieldset)} style={{ border: 0 }}>
      <legend {...stylex.props(styles.legend)}>Choose your franchise</legend>
      <p {...stylex.props(styles.hint)}>
        Pick one, then lock it. A locked franchise can’t be taken by anyone
        else.
      </p>
      <div {...stylex.props(styles.grid)}>
        {TEAMS.map((team, index) => {
          const tone: FranchiseTone = franchiseTone({
            owners,
            guestId,
            franchiseId: team.id,
            selected,
          });
          const holder = franchiseHolder(owners, team.id);
          const status = {
            open: "Open",
            picked: "Your pick",
            yours: "Locked by you",
            taken: `Locked by ${holder?.displayName ?? "another owner"}`,
          }[tone];
          return (
            <div
              key={team.id}
              {...stylex.props(styles.cell, styles.delay(index))}
            >
              <input
                type="radio"
                name="franchise"
                value={team.id}
                checked={current === team.id}
                disabled={tone === "taken" || pending}
                onChange={() => onSelect(team.id)}
                onFocus={(event) =>
                  setFocusedId(
                    showsFocusRing(event.currentTarget) ? team.id : null,
                  )
                }
                onBlur={() => setFocusedId(null)}
                aria-label={`${team.name}. ${status}`}
                {...stylex.props(styles.input)}
              />
              <span
                aria-hidden="true"
                {...stylex.props(
                  styles.tile,
                  tone === "open" && styles.hoverable,
                  tone === "picked" && styles.picked,
                  tone === "yours" && styles.yours,
                  tone === "taken" && styles.taken,
                  focusedId === team.id && styles.focused,
                )}
              >
                <span
                  {...stylex.props(
                    styles.abbr,
                    tone === "taken" && styles.muted,
                  )}
                >
                  <span {...stylex.props(styles.dot(team.color))} />
                  {team.abbreviation}
                </span>
                {tone === "taken" || tone === "yours" ? (
                  <span
                    {...stylex.props(
                      styles.lockIcon,
                      tone === "yours" ? styles.yoursText : styles.muted,
                    )}
                  >
                    <LockIcon />
                  </span>
                ) : null}
                <span
                  {...stylex.props(
                    styles.name,
                    tone === "taken" && styles.muted,
                  )}
                >
                  {team.name}
                </span>
                <span
                  {...stylex.props(
                    styles.status,
                    tone === "picked" && styles.pickedText,
                    tone === "yours" && styles.yoursText,
                    tone === "taken" && styles.muted,
                  )}
                >
                  {status}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
