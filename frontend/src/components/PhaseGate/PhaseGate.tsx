import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import { styles } from "./PhaseGate.styles";
import { PhaseGateAction } from "./PhaseGateAction";

/** One labelled number in the facts row. */
export type PhaseGateFact = {
  /** What the number is. */
  readonly label: string;
  /** The number, already formatted. */
  readonly value: string;
};

/** The props for {@link PhaseGate}. */
type PhaseGateProps = {
  /** The id of the `h1`, which names the section for screen readers. */
  readonly titleId: string;
  /** The short status in the pill, such as "Auction closed". */
  readonly label: string;
  /** The picture at the top. It is decorative, so it is hidden from screen readers. */
  readonly art: ReactNode;
  /** The page's `h1`. */
  readonly title: string;
  /** What the admin reads: what happens next and what the button does. */
  readonly adminMessage: string;
  /** What every other owner reads: what happens next and who moves it on. */
  readonly waitingMessage: string;
  /** Four numbers about the lobby. */
  readonly facts: readonly PhaseGateFact[];
  /** Whether the viewer is the lobby admin, the only guest who can move the lobby on. */
  readonly isAdmin: boolean;
  /** The admin's name, shown to everyone else. */
  readonly adminName: string;
  /** The admin's button, such as "Pick your Playing XI". */
  readonly actionLabel: string;
  /** What the lobby is waiting for the admin to do, as a verb phrase such as "open XI selection". */
  readonly waitingFor: string;
  /** Whether the admin's request is in flight. The button reads as busy and does nothing more. */
  readonly pending: boolean;
  /** Moves the lobby on. Only the admin's button calls it. */
  readonly onProceed: () => void;
  /** The line at the foot of the card, such as the lobby's name and code. */
  readonly note: string;
};

/**
 * The screen that holds a lobby between two phases, such as the end of the auction or the moment
 * every XI is locked. Everyone sees the same card. The lobby admin has the one button that moves
 * the lobby on, and every other owner sees who they are waiting for, because a lobby moves
 * through its phases together. The phase change itself arrives through the lobby's next read.
 *
 * @param props - The card's copy and facts, who the viewer is, and the proceed handler.
 * @returns The screen.
 */
export function PhaseGate({
  titleId,
  label,
  art,
  title,
  adminMessage,
  waitingMessage,
  facts,
  isAdmin,
  adminName,
  actionLabel,
  waitingFor,
  pending,
  onProceed,
  note,
}: PhaseGateProps) {
  return (
    <div {...stylex.props(styles.wrap)}>
      <section aria-labelledby={titleId} {...stylex.props(styles.card)}>
        <p {...stylex.props(styles.pill)}>
          <span {...stylex.props(visuallyHidden.hidden)}>Status: </span>
          {label}
        </p>
        {art}
        <h1 id={titleId} {...stylex.props(styles.title)}>
          {title}
        </h1>
        <p {...stylex.props(styles.message)}>
          {isAdmin ? adminMessage : waitingMessage}
        </p>
        <dl {...stylex.props(styles.facts)}>
          {facts.map((fact) => (
            <div key={fact.label} {...stylex.props(styles.fact)}>
              <dt {...stylex.props(styles.factLabel)}>{fact.label}</dt>
              <dd {...stylex.props(styles.factValue)}>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <PhaseGateAction
          isAdmin={isAdmin}
          adminName={adminName}
          actionLabel={actionLabel}
          waitingFor={waitingFor}
          pending={pending}
          onProceed={onProceed}
        />
        <p {...stylex.props(styles.note)}>{note}</p>
      </section>
    </div>
  );
}
