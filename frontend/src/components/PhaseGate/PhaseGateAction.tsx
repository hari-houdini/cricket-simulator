import * as stylex from "@stylexjs/stylex";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import { styles } from "./PhaseGate.styles";

/** The props for {@link PhaseGateAction}. */
export type PhaseGateActionProps = {
  /** Whether the viewer is the lobby admin, the only guest who can move the lobby on. */
  readonly isAdmin: boolean;
  /** The admin's name, shown to everyone else. */
  readonly adminName: string;
  /** The admin's button, such as "Start the playoffs". */
  readonly actionLabel: string;
  /** What the lobby is waiting for the admin to do, as a verb phrase such as "start the playoffs". */
  readonly waitingFor: string;
  /** Whether the admin's request is in flight. The button reads as busy and does nothing more. */
  readonly pending: boolean;
  /** Moves the lobby on. Only the admin's button calls it. */
  readonly onProceed: () => void;
};

/**
 * The part of a between-phases screen that moves the lobby on: the admin's one button, or, for
 * every other owner, a note on who they are waiting for. A lobby moves through its phases
 * together, so only the admin has a button.
 *
 * @param props - Who the viewer is, the button's label, and the proceed handler.
 * @returns The action area.
 */
export function PhaseGateAction({
  isAdmin,
  adminName,
  actionLabel,
  waitingFor,
  pending,
  onProceed,
}: PhaseGateActionProps) {
  return (
    <div {...stylex.props(styles.actions)}>
      {isAdmin ? (
        <>
          <p {...stylex.props(styles.roleBadge)}>
            <span {...stylex.props(visuallyHidden.hidden)}>Your role: </span>
            You are the lobby admin
          </p>
          <button
            type="button"
            onClick={onProceed}
            disabled={pending}
            aria-busy={pending}
            {...stylex.props(styles.button, pending && styles.buttonBusy)}
          >
            {pending ? "Working…" : actionLabel}
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M3 9h11M10 4l5 5-5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <p {...stylex.props(styles.note)}>
            Everyone in the lobby moves on when you do.
          </p>
        </>
      ) : (
        <output {...stylex.props(styles.waiting)}>
          <span aria-hidden="true" {...stylex.props(styles.dots)}>
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                {...stylex.props(styles.dot, styles.dotDelay(index))}
              />
            ))}
          </span>
          <span {...stylex.props(styles.waitingTitle)}>
            Waiting for {adminName} to {waitingFor}
          </span>
          <span {...stylex.props(styles.waitingNote)}>
            {adminName} is the lobby admin. You all move on together.
          </span>
        </output>
      )}
    </div>
  );
}
