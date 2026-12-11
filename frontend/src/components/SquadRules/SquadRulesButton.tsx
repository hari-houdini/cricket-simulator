"use client";

import * as stylex from "@stylexjs/stylex";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import {
  FLEX_SLOTS,
  GROUP_LIMITS,
  ROLE_MINIMUMS,
} from "../../shared/const/squad-composition.const";
import type { RuleSubject } from "../../shared/utils/squad-composition";
import { Drawer } from "../Drawer/Drawer";
import { SquadProgress } from "./SquadProgress";
import { styles } from "./SquadRulesButton.styles";

/** The props for {@link SquadRulesButton}. */
type SquadRulesButtonProps = {
  /** The viewer's squad, empty before the auction. */
  readonly squad: readonly RuleSubject[];
  /** The control that opened the panel, or `null` while it is closed. */
  readonly opener: HTMLElement | null;
  /** Opens the panel from a control, which gets focus back on close. */
  readonly onOpen: (opener: HTMLElement) => void;
  /** Closes the panel. */
  readonly onClose: () => void;
};

/**
 * The rules the panel lists, from the same constants the lock uses, so the text
 * can never drift from the rule.
 *
 * @returns The rule list.
 */
function RulesList() {
  const roles = ROLE_MINIMUMS;
  const capped = GROUP_LIMITS["indian-capped"];
  const uncapped = GROUP_LIMITS.uncapped;
  return (
    <ul {...stylex.props(styles.rules)}>
      <li>
        <strong {...stylex.props(styles.strong)}>11 places by role.</strong> At
        least {roles.batter} Batters, {roles["wicket-keeper"]} Wicket-keepers,{" "}
        {roles["all-rounder"]} All-rounders and {roles.bowler} Bowlers.
      </li>
      <li>
        <strong {...stylex.props(styles.strong)}>
          {FLEX_SLOTS} flex slots.
        </strong>{" "}
        Any role, for your own strategy.
      </li>
      <li>
        <strong {...stylex.props(styles.strong)}>
          At most {GROUP_LIMITS.overseas.max} overseas players.
        </strong>{" "}
        A hard cap.
      </li>
      <li>
        <strong {...stylex.props(styles.strong)}>
          {capped.min} to {capped.max} Indian capped players
        </strong>{" "}
        and{" "}
        <strong {...stylex.props(styles.strong)}>
          {uncapped.min} to {uncapped.max} uncapped players.
        </strong>
      </li>
    </ul>
  );
}

/**
 * A floating button, always in reach in the lobby, that opens the squad rules
 * in a drawer: the rules in words, then the viewer's own squad against them.
 * It is a pill with its label showing, so it needs no hover tooltip and works
 * by touch. The panel is controlled, so a locked lot can open it too.
 *
 * @param props - The squad, the opener and the open and close handlers.
 * @returns The button and, while open, the panel.
 */
export function SquadRulesButton({
  squad,
  opener,
  onOpen,
  onClose,
}: SquadRulesButtonProps) {
  const open = opener !== null;
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => {
          if (open) {
            onClose();
          } else {
            onOpen(event.currentTarget);
          }
        }}
        {...stylex.props(styles.fab, open && styles.fabOpen)}
      >
        <span aria-hidden="true" {...stylex.props(styles.halo)} />
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12l2.5 2.5L15.5 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>
          Squad rules · {squad.length}/{SQUAD_SIZE}
        </span>
      </button>
      {open ? (
        <Drawer title="Squad rules" opener={opener} onClose={onClose}>
          <div {...stylex.props(styles.body)}>
            <p {...stylex.props(styles.intro)}>
              Your squad of {SQUAD_SIZE} must meet these. A player who would
              break them is locked for you, and the bid button says why.
            </p>
            <RulesList />
            <h3 {...stylex.props(styles.heading)}>Your squad</h3>
            <SquadProgress squad={squad} />
          </div>
        </Drawer>
      ) : null}
    </>
  );
}
