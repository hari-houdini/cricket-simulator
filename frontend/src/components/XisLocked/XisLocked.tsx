import * as stylex from "@stylexjs/stylex";

import {
  FRANCHISE_COUNT,
  MATCHES_PER_FRANCHISE,
} from "../../shared/const/league.const";
import { PhaseGate } from "../PhaseGate/PhaseGate";
import { styles } from "./XisLocked.styles";

/** The props for {@link XisLocked}. */
type XisLockedProps = {
  /** The lobby's name, shown under the button. */
  readonly lobbyName: string;
  /** The lobby's code. */
  readonly code: string;
  /** How many owners have locked an XI. */
  readonly locked: number;
  /** How many owners are in the lobby. */
  readonly owners: number;
  /** Whether the viewer is the lobby admin, the only guest who can start the season. */
  readonly isAdmin: boolean;
  /** The admin's name, shown to everyone else while they wait. */
  readonly adminName: string;
  /** Whether the admin's request is in flight. */
  readonly pending: boolean;
  /** Starts the season for the whole lobby. Only the admin's button calls it. */
  readonly onProceed: () => void;
};

/**
 * An overhead pitch: two batters run between the creases while the lobby waits for the first
 * ball. Decorative, since the headline says it in words, so it is hidden from screen readers. The
 * running stops under reduced motion and the batters rest at the creases.
 *
 * @returns The art.
 */
function PitchArt() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.pitch)}>
      <svg
        viewBox="0 0 220 70"
        focusable="false"
        aria-hidden="true"
        {...stylex.props(styles.svg)}
      >
        <rect x="4" y="12" width="212" height="46" rx="23" fill="#0d0f12" />
        <rect
          x="24"
          y="22"
          width="172"
          height="26"
          rx="6"
          fill="#1b1f25"
          {...stylex.props(styles.surface)}
        />
        <line
          x1="40"
          y1="20"
          x2="40"
          y2="50"
          stroke="#a9afba"
          strokeWidth="2"
        />
        <line
          x1="180"
          y1="20"
          x2="180"
          y2="50"
          stroke="#a9afba"
          strokeWidth="2"
        />
        <g stroke="#eef0f3" strokeWidth="2" strokeLinecap="round">
          <path d="M30 29v12M34 29v12M38 29v12" />
          <path d="M182 29v12M186 29v12M190 29v12" />
        </g>
        <circle
          cx="52"
          cy="29"
          r="6"
          fill="#cedc00"
          {...stylex.props(styles.batter)}
        />
        <circle
          cx="52"
          cy="41"
          r="6"
          fill="#ff8000"
          {...stylex.props(styles.batter, styles.batterOther)}
        />
      </svg>
    </div>
  );
}

/**
 * The screen the lobby holds on once every XI is locked, before the season starts: two batters
 * run between the creases, the lobby's numbers are shown, and the admin's one button starts the
 * season for everyone. Every other owner waits here and sees who they are waiting for.
 *
 * @param props - The lobby, how many XIs are locked, who the viewer is, and the proceed handler.
 * @returns The screen.
 */
export function XisLocked({
  lobbyName,
  code,
  locked,
  owners,
  isAdmin,
  adminName,
  pending,
  onProceed,
}: XisLockedProps) {
  return (
    <PhaseGate
      titleId="locked-title"
      label="Playing XIs locked"
      art={<PitchArt />}
      title="Every XI is locked"
      adminMessage="Nobody can change a team now. Start the season when your lobby is ready."
      waitingMessage={`Nobody can change a team now. ${adminName}, the lobby admin, starts the season.`}
      facts={[
        { label: "Owners locked", value: `${locked} of ${owners}` },
        { label: "Admin", value: adminName },
        { label: "Matches each", value: String(MATCHES_PER_FRANCHISE) },
        { label: "Franchises", value: String(FRANCHISE_COUNT) },
      ]}
      isAdmin={isAdmin}
      adminName={adminName}
      actionLabel="Start the season"
      waitingFor="start the season"
      pending={pending}
      onProceed={onProceed}
      note={`${lobbyName} · lobby ${code}`}
    />
  );
}
