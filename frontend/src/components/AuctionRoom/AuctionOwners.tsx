"use client";

import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";
import { useId } from "react";

import {
  SQUAD_SIZE,
  STARTING_PURSE_LAKHS,
} from "../../shared/const/auction.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import {
  describeOwnerStatus,
  isOut,
  ownerStatus,
} from "../../shared/utils/auction-room";
import { formatLakhs } from "../../shared/utils/format-money";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { lobbyAdmin } from "../../shared/utils/lobby-room";
import type { DrawerTarget } from "./AuctionDrawer.types";
import { ChevronRight } from "./AuctionIcons";
import { styles } from "./AuctionOwners.styles";

/** The props for {@link AuctionOwners}. */
type AuctionOwnersProps = {
  /** The auction as last read. */
  readonly auction: Auction;
  /** The lobby's owners, for franchises and the admin. */
  readonly owners: readonly Owner[];
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** What the open drawer shows, or `null` when none is open. */
  readonly active: DrawerTarget | null;
  /** Opens a drawer, handing over the control so focus can return to it. */
  readonly onOpen: (target: DrawerTarget, opener: HTMLElement) => void;
};

/**
 * Every owner's standing in the auction: franchise, Admin and You, status in
 * words, purse, and squad count with a row of places. Each row is a button that
 * opens a drawer with that owner's squad, each player's role and the price paid.
 *
 * @param props - The auction, the owners, the viewer and the drawer handlers.
 * @returns The owners list.
 */
export function AuctionOwners({
  auction,
  owners,
  guestId,
  active,
  onOpen,
}: AuctionOwnersProps) {
  const headingId = useId();
  const admin = lobbyAdmin(owners);

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} {...stylex.props(styles.heading)}>
        Owners
      </h2>
      <ul {...stylex.props(styles.list)}>
        {auction.purses.map((purse, index) => {
          const owner = owners.find((item) => item.guestId === purse.guestId);
          const franchiseId = owner?.franchiseId ?? null;
          const status = ownerStatus(auction, purse);
          const isOpen =
            active?.kind === "owner" && active.guestId === purse.guestId;
          const you = purse.guestId === guestId;
          const fill = Math.min(1, purse.purseLakhs / STARTING_PURSE_LAKHS);
          return (
            <li
              key={purse.guestId}
              {...stylex.props(
                styles.item,
                styles.delay(index),
                you && styles.you,
                status === "leading" && styles.leading,
                isOut(status) && styles.out,
              )}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                onClick={(event) =>
                  onOpen(
                    { kind: "owner", guestId: purse.guestId },
                    event.currentTarget,
                  )
                }
                {...stylex.props(styles.header)}
              >
                <span
                  {...stylex.props(
                    styles.abbr,
                    admin?.guestId === purse.guestId && styles.admin,
                  )}
                >
                  {franchiseId ? franchiseAbbreviation(franchiseId) : "—"}
                  {franchiseId ? (
                    <span {...stylex.props(visuallyHidden.hidden)}>
                      {" "}
                      {franchiseName(franchiseId)}
                    </span>
                  ) : null}
                </span>
                <span {...stylex.props(styles.main)}>
                  <span {...stylex.props(styles.nameRow)}>
                    <strong {...stylex.props(styles.name)}>
                      {purse.displayName}
                    </strong>
                    {admin?.guestId === purse.guestId ? (
                      <span {...stylex.props(styles.badge, styles.badgeAdmin)}>
                        Admin
                      </span>
                    ) : null}
                    {you ? (
                      <span {...stylex.props(styles.badge, styles.badgeYou)}>
                        You
                      </span>
                    ) : null}
                  </span>
                  <span
                    {...stylex.props(
                      styles.status,
                      status === "leading" && styles.statusLeading,
                      status === "priced-out" && styles.statusPriced,
                    )}
                  >
                    {describeOwnerStatus(status, purse.squad.length)}
                  </span>
                </span>
                <span {...stylex.props(styles.purse)}>
                  <span {...stylex.props(styles.key)}>Purse</span>
                  <span {...stylex.props(styles.value)}>
                    {formatLakhs(purse.purseLakhs)}
                  </span>
                </span>
                <span {...stylex.props(styles.squad)}>
                  <span {...stylex.props(styles.key)}>Squad</span>
                  <span {...stylex.props(styles.value)}>
                    {purse.squad.length} of {SQUAD_SIZE}
                  </span>
                  <span aria-hidden="true" {...stylex.props(styles.pips)}>
                    {Array.from({ length: SQUAD_SIZE }, (_, place) => (
                      <i
                        // Fifteen fixed places that never reorder.
                        // biome-ignore lint/suspicious/noArrayIndexKey: fixed places
                        key={place}
                        {...stylex.props(
                          styles.pip,
                          place < purse.squad.length && styles.pipOn,
                        )}
                      />
                    ))}
                  </span>
                  <span {...stylex.props(styles.open)}>
                    View squad
                    <ChevronRight />
                  </span>
                </span>
                <span aria-hidden="true" {...stylex.props(styles.bar)}>
                  <span
                    style={{ "--fill": String(fill) } as CSSProperties}
                    {...stylex.props(styles.barFill)}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
