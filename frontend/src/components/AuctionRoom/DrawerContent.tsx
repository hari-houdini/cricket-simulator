import * as stylex from "@stylexjs/stylex";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";
import {
  describeOwnerStatus,
  ownerFranchiseId,
  ownerStatus,
  squadWithPrices,
} from "../../shared/utils/auction-room";
import { formatLakhs } from "../../shared/utils/format-money";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { SquadProgress } from "../SquadRules/SquadProgress";
import type { DrawerTarget } from "./AuctionDrawer.types";
import { styles } from "./DrawerContent.styles";
import { PlayerList, PlayerRow } from "./PlayerRow";

/** The props for {@link DrawerContent}. */
type DrawerContentProps = {
  /** What the drawer shows. */
  readonly target: DrawerTarget;
  /** The auction as last read, so an open drawer stays current. */
  readonly auction: Auction;
  /** The lobby's owners, for franchises. */
  readonly owners: readonly Owner[];
  /** The players still to come, or `null` while they load. */
  readonly upcoming: readonly Player[] | null;
};

/**
 * The drawer's title for a target.
 *
 * @param target - What the drawer shows.
 * @param auction - The auction, for an owner's name.
 * @returns The heading text.
 */
export function drawerTitle(target: DrawerTarget, auction: Auction): string {
  switch (target.kind) {
    case "log":
      return "Bid log";
    case "sold":
      return "Sold";
    case "unsold":
      return "Unsold";
    case "left":
      return "Left to come";
    case "owner": {
      const name = auction.purses.find(
        (purse) => purse.guestId === target.guestId,
      )?.displayName;
      return name ? `${name}’s squad` : "Squad";
    }
  }
}

/**
 * What goes inside the drawer for a target: the bid log, one of the three
 * scorecards with prices, or an owner's squad with what each player cost.
 * It reads the live auction, so an open drawer keeps up with new bids.
 *
 * @param props - The target, the auction, the owners and the players to come.
 * @returns The content.
 */
export function DrawerContent({
  target,
  auction,
  owners,
  upcoming,
}: DrawerContentProps) {
  switch (target.kind) {
    case "log":
      return (
        <PlayerList label="Bids, newest first" empty="No bids yet.">
          {[...auction.log].reverse().map((entry) => (
            <PlayerRow
              key={entry.sequence}
              name={entry.playerName}
              detail={`Bid ${entry.sequence} · ${entry.displayName}`}
              amountLabel="Bid of"
              amount={formatLakhs(entry.amountLakhs)}
            />
          ))}
        </PlayerList>
      );
    case "sold":
      return (
        <PlayerList
          label="Sold players, newest first"
          empty="No players sold yet."
        >
          {[...auction.sold].reverse().map((sale) => {
            const franchiseId = ownerFranchiseId(owners, sale.guestId);
            return (
              <PlayerRow
                key={sale.player.id}
                name={sale.player.name}
                role={sale.player.role}
                detail={`${sale.displayName}${franchiseId ? ` · ${franchiseAbbreviation(franchiseId)}` : ""}`}
                amountLabel="Sold for"
                amount={formatLakhs(sale.amountLakhs)}
              />
            );
          })}
        </PlayerList>
      );
    case "unsold":
      return (
        <PlayerList label="Unsold players" empty="No players unsold so far.">
          {auction.unsold.map((player) => (
            <PlayerRow
              key={player.id}
              name={player.name}
              role={player.role}
              amountLabel="Base price"
              amount={formatLakhs(player.basePrice)}
            />
          ))}
        </PlayerList>
      );
    case "left":
      return upcoming === null ? (
        <p aria-busy="true" {...stylex.props(styles.loading)}>
          Loading the players to come…
        </p>
      ) : (
        <PlayerList
          label="Players still to come, highest base price first"
          empty="No players left."
        >
          {upcoming.map((player) => (
            <PlayerRow
              key={player.id}
              name={player.name}
              role={player.role}
              amountLabel="Base price"
              amount={formatLakhs(player.basePrice)}
            />
          ))}
        </PlayerList>
      );
    case "owner": {
      const purse = auction.purses.find(
        (item) => item.guestId === target.guestId,
      );
      if (!purse) {
        return null;
      }
      const franchiseId = ownerFranchiseId(owners, purse.guestId);
      return (
        <>
          <p {...stylex.props(styles.status)}>
            {franchiseId
              ? `${franchiseName(franchiseId)} (${franchiseAbbreviation(franchiseId)}). `
              : ""}
            {describeOwnerStatus(
              ownerStatus(auction, purse),
              purse.squad.length,
            )}
          </p>
          <dl {...stylex.props(styles.summary)}>
            <div {...stylex.props(styles.cell)}>
              <dt {...stylex.props(styles.key)}>Purse</dt>
              <dd {...stylex.props(styles.value)}>
                {formatLakhs(purse.purseLakhs)}
              </dd>
            </div>
            <div {...stylex.props(styles.cell)}>
              <dt {...stylex.props(styles.key)}>Squad</dt>
              <dd {...stylex.props(styles.value)}>
                {purse.squad.length} of {SQUAD_SIZE}
              </dd>
            </div>
            <div {...stylex.props(styles.cell)}>
              <dt {...stylex.props(styles.key)}>Spent</dt>
              <dd {...stylex.props(styles.value)}>
                {formatLakhs(
                  squadWithPrices(auction, purse.guestId).reduce(
                    (total, entry) => total + (entry.amountLakhs ?? 0),
                    0,
                  ),
                )}
              </dd>
            </div>
          </dl>
          <SquadProgress squad={purse.squad} />
          <h3 {...stylex.props(styles.listHeading)}>Players and prices</h3>
          <PlayerList
            label={`${purse.displayName}’s squad`}
            empty={`${purse.displayName} has not bought anyone yet.`}
          >
            {squadWithPrices(auction, purse.guestId).map((entry) => (
              <PlayerRow
                key={entry.player.id}
                name={entry.player.name}
                role={entry.player.role}
                amountLabel="Bought for"
                amount={
                  entry.amountLakhs === null
                    ? "Not recorded"
                    : formatLakhs(entry.amountLakhs)
                }
              />
            ))}
          </PlayerList>
        </>
      );
    }
  }
}
