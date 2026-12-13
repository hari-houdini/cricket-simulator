"use client";

import * as stylex from "@stylexjs/stylex";
import { type CSSProperties, useCallback, useState } from "react";

import { STAGE_DEFAULT_ACCENT } from "../../shared/const/team-accent.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import { ownerFranchiseId } from "../../shared/utils/auction-room";
import { teamStyle } from "../../shared/utils/team-style";
import { styles } from "./AuctionStage.styles";
import type { StageTarget, Upcoming } from "./auction-stage.types";
import { CrownVariant } from "./CrownVariant";
import { StageDrawer } from "./StageDrawer";
import { StageDrawerContent, stageDrawerTitle } from "./StageDrawerContent";

/** The custom properties for the no-bid accent: the same pair `teamStyle` sets for a franchise. */
const STAGE_STYLE = {
  "--team": STAGE_DEFAULT_ACCENT.hex,
  "--team-rgb": STAGE_DEFAULT_ACCENT.rgb,
} as CSSProperties;

/** The font variables the page shell defines, which a portalled drawer has to be handed. */
const FONT_VARIABLES = [
  "--font-red-hat-display",
  "--font-red-hat-text",
] as const;

/** The props for {@link AuctionStage}. */
type AuctionStageProps = {
  /** The lobby's name. */
  readonly lobbyName: string;
  /** The lobby's owners, for franchises and the admin. */
  readonly owners: readonly Owner[];
  /** The auction as last read. */
  readonly auction: Auction;
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** The clock, so the countdown moves between reads. */
  readonly now: number;
  /** True while a bid is in flight. */
  readonly pending: boolean;
  /** The latest line for the live region. */
  readonly announcement: string;
  /** The players still to come, or `null` until they have loaded. */
  readonly upcoming: Upcoming;
  /** Asked for when the Left drawer opens, so the app can load the players. */
  readonly onNeedUpcoming: () => void;
  /** Places a bid at the lot's minimum next amount. */
  readonly onBid: (amountLakhs: number) => void;
  /** Opens the squad rules from a locked lot. */
  readonly onOpenRules?: (opener: HTMLElement) => void;
  /** Whether the lobby name is the page's `h1`. Leave it off when the page already has one. */
  readonly showHeading?: boolean;
};

/**
 * The auction page. The stage owns what the layout needs around it:
 * the drawer (a bottom sheet on a phone, a side panel from 768px), the live region, the team
 * colour of the lot, and the ambient glow. The layout only decides how to arrange it.
 *
 * @param props - The lobby, the auction, the viewer, the clock and the handlers.
 * @returns The auction page.
 */
export function AuctionStage({
  lobbyName,
  owners,
  auction,
  guestId,
  now,
  pending,
  announcement,
  upcoming,
  onNeedUpcoming,
  onBid,
  onOpenRules,
  showHeading = true,
}: AuctionStageProps) {
  const [open, setOpen] = useState<{
    target: StageTarget;
    opener: HTMLElement;
    fonts: CSSProperties;
  } | null>(null);

  const openDrawer = useCallback(
    (target: StageTarget, opener: HTMLElement) => {
      // The drawer is portalled to the body, outside the shell that loads the fonts, so it
      // carries the font variables over by value.
      const computed = getComputedStyle(opener);
      const fonts = Object.fromEntries(
        FONT_VARIABLES.map((name) => [name, computed.getPropertyValue(name)]),
      ) as CSSProperties;
      setOpen({ target, opener, fonts });
      if (target.kind === "left") {
        onNeedUpcoming();
      }
    },
    [onNeedUpcoming],
  );

  // The page wears the colour of whoever leads the lot. Before a bid it wears the app's lime.
  const leaderId = auction.lot?.highBid?.guestId ?? null;
  const accentFranchiseId =
    leaderId === null ? null : ownerFranchiseId(owners, leaderId);
  const rootProps = stylex.props(styles.root);
  const view = {
    lobbyName,
    showHeading,
    owners,
    auction,
    guestId,
    now,
    pending,
    onBid,
    ...(onOpenRules ? { onOpenRules } : {}),
    active: open?.target ?? null,
    onOpen: openDrawer,
    accentFranchiseId,
  };

  return (
    <div
      {...rootProps}
      style={{
        ...rootProps.style,
        ...(leaderId === null ? STAGE_STYLE : teamStyle(accentFranchiseId)),
      }}
    >
      <output aria-live="polite" {...stylex.props(visuallyHidden.hidden)}>
        {announcement}
      </output>

      <CrownVariant {...view} />

      {open ? (
        <StageDrawer
          title={stageDrawerTitle(open.target, auction)}
          opener={open.opener}
          onClose={() => setOpen(null)}
          fonts={open.fonts}
        >
          <StageDrawerContent
            target={open.target}
            auction={auction}
            owners={owners}
            guestId={guestId}
            upcoming={upcoming}
          />
        </StageDrawer>
      ) : null}
    </div>
  );
}
