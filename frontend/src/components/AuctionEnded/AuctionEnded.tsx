import * as stylex from "@stylexjs/stylex";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import { formatLakhs } from "../../shared/utils/format-money";
import { PhaseGate } from "../PhaseGate/PhaseGate";
import { styles } from "./AuctionEnded.styles";

/** The props for {@link AuctionEnded}. */
type AuctionEndedProps = {
  /** The lobby's name, shown under the button. */
  readonly lobbyName: string;
  /** The lobby's code. */
  readonly code: string;
  /** How many players the viewer bought. */
  readonly squadSize: number;
  /** What the viewer spent, in lakhs. */
  readonly spentLakhs: number;
  /** What the viewer has left, in lakhs. */
  readonly purseLakhs: number;
  /** How many owners are in the lobby. */
  readonly owners: number;
  /** Whether the viewer is the lobby admin, the only guest who can open XI selection. */
  readonly isAdmin: boolean;
  /** The admin's name, shown to everyone else while they wait. */
  readonly adminName: string;
  /** Whether the admin's request is in flight. */
  readonly pending: boolean;
  /** Opens XI selection for the whole lobby. Only the admin's button calls it. */
  readonly onProceed: () => void;
};

/**
 * The gavel strikes its block and stamps SOLD. Decorative: the headline says it in words.
 *
 * @returns The art.
 */
function HammerArt() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.art)}>
      <svg
        viewBox="0 0 200 120"
        focusable="false"
        aria-hidden="true"
        {...stylex.props(styles.svg)}
      >
        <circle
          cx="68"
          cy="84"
          r="26"
          fill="none"
          stroke="#cedc00"
          strokeWidth="2"
          {...stylex.props(styles.ring)}
        />
        <circle
          cx="68"
          cy="84"
          r="26"
          fill="none"
          stroke="#cedc00"
          strokeWidth="1.5"
          {...stylex.props(styles.ring, styles.ringLate)}
        />
        <g {...stylex.props(styles.block)}>
          <rect x="26" y="68" width="84" height="22" rx="8" fill="#262b33" />
          <rect
            x="26"
            y="68"
            width="84"
            height="6"
            rx="3"
            fill="rgba(255,255,255,.07)"
          />
          <rect x="14" y="90" width="108" height="10" rx="5" fill="#14171c" />
        </g>
        <g {...stylex.props(styles.gavel)}>
          <rect x="76" y="34" width="96" height="12" rx="6" fill="#8e95a1" />
          <rect x="48" y="12" width="36" height="54" rx="9" fill="#cfd5dd" />
          <rect
            x="48"
            y="12"
            width="36"
            height="12"
            rx="6"
            fill="rgba(255,255,255,.35)"
          />
          <rect
            x="48"
            y="52"
            width="36"
            height="14"
            rx="6"
            fill="rgba(0,0,0,.2)"
          />
        </g>
      </svg>
      <span {...stylex.props(styles.sold)}>SOLD</span>
    </div>
  );
}

/**
 * The screen the lobby holds on when the last lot is sold: a gavel strikes, the owner's numbers
 * are shown, and the admin's one button opens XI selection for everyone. Every other owner waits
 * here and sees who they are waiting for.
 *
 * @param props - The lobby, the owner's numbers, who the viewer is, and the proceed handler.
 * @returns The screen.
 */
export function AuctionEnded({
  lobbyName,
  code,
  squadSize,
  spentLakhs,
  purseLakhs,
  owners,
  isAdmin,
  adminName,
  pending,
  onProceed,
}: AuctionEndedProps) {
  return (
    <PhaseGate
      titleId="ended-title"
      label="Auction closed"
      art={<HammerArt />}
      title="The auction is over"
      adminMessage="Every squad is full. When you are ready, open XI selection. Each owner then names a starting XI and an impact player, and has 2 minutes to lock it."
      waitingMessage="Every squad is full. Next, each owner names a starting XI and an impact player, with 2 minutes to lock it."
      facts={[
        { label: "Your squad", value: `${squadSize} of ${SQUAD_SIZE}` },
        { label: "You spent", value: formatLakhs(spentLakhs) },
        { label: "Purse left", value: formatLakhs(purseLakhs) },
        { label: "Owners", value: String(owners) },
      ]}
      isAdmin={isAdmin}
      adminName={adminName}
      actionLabel="Pick your Playing XI"
      waitingFor="open XI selection"
      pending={pending}
      onProceed={onProceed}
      note={`${lobbyName} · lobby ${code}`}
    />
  );
}
