"use client";

import * as stylex from "@stylexjs/stylex";
import { useCallback, useState } from "react";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";
import { Drawer } from "../Drawer/Drawer";
import type { DrawerTarget } from "./AuctionDrawer.types";
import { AuctionDone, AuctionLot } from "./AuctionLot";
import { AuctionOwners } from "./AuctionOwners";
import { styles } from "./AuctionRoom.styles";
import { DrawerContent, drawerTitle } from "./DrawerContent";
import { ScoreTiles } from "./ScoreTiles";

/** The props for {@link AuctionRoom}. */
type AuctionRoomProps = {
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
  readonly upcoming: readonly Player[] | null;
  /** Asked for when the Left drawer opens, so the app can load the players. */
  readonly onNeedUpcoming: () => void;
  /** Places a bid at the lot's minimum next amount. */
  readonly onBid: (amountLakhs: number) => void;
  /** Opens the squad rules from a locked lot. */
  readonly onOpenRules?: (opener: HTMLElement) => void;
  /** Whether to show the lobby name above the board. Leave it off when the page already has one. */
  readonly showHeading?: boolean;
};

/**
 * The auction screen on the Scoreboard layout. A board of flip tiles (Sold,
 * Unsold, Left) and a bid log button, each opening a drawer: from the right on
 * a wide screen, from the bottom on a phone. Below the board the lot sits beside
 * the owners, and each owner opens a drawer with their squad and what each
 * player cost. Once every lot is settled the
 * lot is replaced by the completion card.
 *
 * @param props - The lobby, the auction, the viewer, the clock and the handlers.
 * @returns The auction screen.
 */
export function AuctionRoom({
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
}: AuctionRoomProps) {
  const [open, setOpen] = useState<{
    target: DrawerTarget;
    opener: HTMLElement;
  } | null>(null);

  /**
   * Opens a drawer. The Left card asks the app for the players to come.
   *
   * @param target - What to show.
   * @param opener - The control pressed, which gets focus back on close.
   */
  const openDrawer = useCallback(
    (target: DrawerTarget, opener: HTMLElement) => {
      setOpen({ target, opener });
      if (target.kind === "left") {
        onNeedUpcoming();
      }
    },
    [onNeedUpcoming],
  );

  return (
    <div {...stylex.props(styles.room)}>
      {showHeading ? (
        <header {...stylex.props(styles.head)}>
          <p {...stylex.props(styles.kicker)}>Auction</p>
          <h1 {...stylex.props(styles.title)}>{lobbyName}</h1>
        </header>
      ) : null}

      <output aria-live="polite" {...stylex.props(visuallyHidden.hidden)}>
        {announcement}
      </output>

      <section aria-label="Auction progress" {...stylex.props(styles.board)}>
        <ScoreTiles
          auction={auction}
          active={open?.target ?? null}
          onOpen={openDrawer}
        />
      </section>

      <div {...stylex.props(styles.columns)}>
        <div {...stylex.props(styles.stage)}>
          {auction.status === "complete" || auction.lot === null ? (
            <AuctionDone auction={auction} />
          ) : (
            <AuctionLot
              auction={auction}
              guestId={guestId}
              now={now}
              pending={pending}
              onBid={onBid}
              {...(onOpenRules ? { onOpenRules } : {})}
            />
          )}
        </div>
        <AuctionOwners
          auction={auction}
          owners={owners}
          guestId={guestId}
          active={open?.target ?? null}
          onOpen={openDrawer}
        />
      </div>
      {open ? (
        <Drawer
          title={drawerTitle(open.target, auction)}
          opener={open.opener}
          onClose={() => setOpen(null)}
        >
          <DrawerContent
            target={open.target}
            auction={auction}
            owners={owners}
            upcoming={upcoming}
          />
        </Drawer>
      ) : null}
    </div>
  );
}
