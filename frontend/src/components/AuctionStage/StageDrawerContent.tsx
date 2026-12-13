import * as stylex from "@stylexjs/stylex";
import type { CSSProperties, ReactNode } from "react";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import {
  PLAYER_ROLE_LABELS,
  PLAYER_ROLES,
} from "../../shared/const/player.const";
import { base } from "../../shared/const/stage-base.styles";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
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
import { lobbyAdmin } from "../../shared/utils/lobby-room";
import { teamStyle } from "../../shared/utils/team-style";
import type { StageTarget, Upcoming } from "./auction-stage.types";
import { styles } from "./StageDrawer.styles";

/**
 * The drawer's title for a target.
 *
 * @param target - What the drawer shows.
 * @param auction - The auction, for an owner's name.
 * @returns The heading text.
 */
export function stageDrawerTitle(
  target: StageTarget,
  auction: Auction,
): string {
  switch (target.kind) {
    case "log":
      return "Bid log";
    case "sold":
      return "Sold players";
    case "unsold":
      return "Unsold pool";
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

/** The props for {@link StageDrawerContent}. */
type StageDrawerContentProps = {
  /** What the drawer shows. */
  readonly target: StageTarget;
  /** The auction as last read, so an open drawer stays current. */
  readonly auction: Auction;
  /** The lobby's owners, for franchises and the admin. */
  readonly owners: readonly Owner[];
  /** The viewer. */
  readonly guestId: string;
  /** The players still to come, or `null` while they load. */
  readonly upcoming: Upcoming;
};

/**
 * One player in a list: team badge (when there is a buyer), name, role in words, and a price. The
 * price's label is visually hidden, so a screen reader hears what the figure means.
 *
 * @param props - What to show.
 * @returns A list item.
 */
function Row({
  index,
  name,
  detail,
  franchiseId,
  amountLabel,
  amount,
  lead,
}: {
  readonly index: number;
  readonly name: string;
  readonly detail: string;
  readonly franchiseId?: string | null;
  readonly amountLabel: string;
  readonly amount: string;
  readonly lead?: string;
}) {
  const withBadge = franchiseId !== undefined || lead !== undefined;
  const props = stylex.props(
    styles.row,
    !withBadge && styles.rowPlain,
    styles.delay(index),
  );
  return (
    <li
      {...props}
      style={{
        ...props.style,
        ...(franchiseId !== undefined ? teamStyle(franchiseId) : {}),
      }}
    >
      {franchiseId !== undefined ? (
        <span {...stylex.props(base.badge)}>
          {franchiseId ? franchiseAbbreviation(franchiseId) : "—"}
          {franchiseId ? (
            <span {...stylex.props(visuallyHidden.hidden)}>
              {" "}
              {franchiseName(franchiseId)}
            </span>
          ) : null}
        </span>
      ) : lead !== undefined ? (
        <span {...stylex.props(styles.seq, base.num)}>{lead}</span>
      ) : null}
      <span {...stylex.props(styles.main)}>
        <strong {...stylex.props(styles.name)}>{name}</strong>
        <span {...stylex.props(styles.meta)}>{detail}</span>
      </span>
      <span
        {...stylex.props(styles.amount, franchiseId ? styles.amountTeam : null)}
      >
        <span {...stylex.props(visuallyHidden.hidden)}>{amountLabel} </span>
        {amount}
      </span>
    </li>
  );
}

/**
 * A list with a name for screen readers, or a line when it has no rows.
 *
 * @param props.label - Names the list.
 * @param props.empty - What to say with no rows.
 * @param props.children - The rows.
 * @returns The list or the line.
 */
function List({
  label,
  empty,
  children,
}: {
  readonly label: string;
  readonly empty: string;
  readonly children: ReactNode[];
}) {
  if (children.length === 0) {
    return <p {...stylex.props(styles.empty)}>{empty}</p>;
  }
  return (
    <ol aria-label={label} {...stylex.props(styles.list)}>
      {children}
    </ol>
  );
}

/**
 * What goes inside the drawer: the bid log, one of the three scorecards with prices, or an
 * owner's squad grouped by role with what each player cost. It reads the live auction, so an
 * open drawer keeps up with new bids.
 *
 * @param props - The target, the auction, the owners, the viewer and the players to come.
 * @returns The content.
 */
export function StageDrawerContent({
  target,
  auction,
  owners,
  guestId,
  upcoming,
}: StageDrawerContentProps) {
  switch (target.kind) {
    case "log":
      return (
        <List label="Bids, newest first" empty="No bids yet.">
          {[...auction.log].reverse().map((entry, index) => {
            const franchiseId = ownerFranchiseId(owners, entry.guestId);
            return (
              <Row
                key={entry.sequence}
                index={index}
                franchiseId={franchiseId}
                name={entry.playerName}
                detail={`Bid ${entry.sequence} · ${entry.displayName}${entry.guestId === guestId ? " (you)" : ""}`}
                amountLabel="Bid of"
                amount={formatLakhs(entry.amountLakhs)}
              />
            );
          })}
        </List>
      );
    case "sold":
      return (
        <List label="Sold players, newest first" empty="No players sold yet.">
          {[...auction.sold].reverse().map((sale, index) => {
            const franchiseId = ownerFranchiseId(owners, sale.guestId);
            return (
              <Row
                key={sale.player.id}
                index={index}
                franchiseId={franchiseId}
                name={sale.player.name}
                detail={`${PLAYER_ROLE_LABELS[sale.player.role]} · ${sale.displayName}`}
                amountLabel="Sold for"
                amount={formatLakhs(sale.amountLakhs)}
              />
            );
          })}
        </List>
      );
    case "unsold":
      return (
        <>
          <p {...stylex.props(styles.note)}>
            Nobody bid on these players. They are out of this auction.
          </p>
          <List label="Unsold players" empty="No players unsold so far.">
            {auction.unsold.map((player, index) => (
              <Row
                key={player.id}
                index={index}
                name={player.name}
                detail={PLAYER_ROLE_LABELS[player.role]}
                amountLabel="Base price"
                amount={formatLakhs(player.basePrice)}
              />
            ))}
          </List>
        </>
      );
    case "left":
      return upcoming === null ? (
        <p aria-busy="true" {...stylex.props(styles.loading)}>
          Loading the players to come…
        </p>
      ) : (
        <List
          label="Players still to come, highest base price first"
          empty="No players left."
        >
          {upcoming.map((player, index) => (
            <Row
              key={player.id}
              index={index}
              name={player.name}
              detail={PLAYER_ROLE_LABELS[player.role]}
              amountLabel="Base price"
              amount={formatLakhs(player.basePrice)}
            />
          ))}
        </List>
      );
    case "owner": {
      const purse = auction.purses.find(
        (item) => item.guestId === target.guestId,
      );
      if (!purse) {
        return null;
      }
      const franchiseId = ownerFranchiseId(owners, purse.guestId);
      const entries = squadWithPrices(auction, purse.guestId);
      const spent = entries.reduce(
        (total, entry) => total + (entry.amountLakhs ?? 0),
        0,
      );
      const admin = lobbyAdmin(owners)?.guestId === purse.guestId;
      const you = purse.guestId === guestId;
      let place = 0;
      return (
        <div style={teamStyle(franchiseId) as CSSProperties}>
          <section aria-label="Summary" {...stylex.props(styles.hero)}>
            <p {...stylex.props(styles.heroHead)}>
              <span {...stylex.props(base.badge)}>
                {franchiseId ? franchiseAbbreviation(franchiseId) : "—"}
              </span>
              <strong>
                {franchiseId ? franchiseName(franchiseId) : "No franchise"}
              </strong>
              {admin ? <span {...stylex.props(base.tag)}>Admin</span> : null}
              {you ? <span {...stylex.props(base.tag)}>You</span> : null}
            </p>
            <p {...stylex.props(styles.meta)}>
              {describeOwnerStatus(
                ownerStatus(auction, purse),
                purse.squad.length,
              )}
            </p>
            <dl {...stylex.props(styles.stats)}>
              <div {...stylex.props(styles.stat)}>
                <dt {...stylex.props(styles.statKey)}>Purse</dt>
                <dd {...stylex.props(styles.statValue)}>
                  {formatLakhs(purse.purseLakhs)}
                </dd>
              </div>
              <div {...stylex.props(styles.stat)}>
                <dt {...stylex.props(styles.statKey)}>Spent</dt>
                <dd {...stylex.props(styles.statValue)}>
                  {formatLakhs(spent)}
                </dd>
              </div>
              <div {...stylex.props(styles.stat)}>
                <dt {...stylex.props(styles.statKey)}>Squad</dt>
                <dd {...stylex.props(styles.statValue)}>
                  {purse.squad.length}/{SQUAD_SIZE}
                </dd>
              </div>
            </dl>
          </section>
          {entries.length === 0 ? (
            <p {...stylex.props(styles.empty)}>
              {purse.displayName} has not bought anyone yet.
            </p>
          ) : (
            PLAYER_ROLES.map((role) => {
              const inRole = entries.filter(
                (entry: { player: Player }) => entry.player.role === role,
              );
              if (inRole.length === 0) {
                return null;
              }
              return (
                <section
                  key={role}
                  aria-label={PLAYER_ROLE_LABELS[role]}
                  {...stylex.props(styles.group)}
                >
                  <h3 {...stylex.props(styles.groupHead)}>
                    {PLAYER_ROLE_LABELS[role]}
                    <span {...stylex.props(styles.groupCount)}>
                      {inRole.length}
                    </span>
                  </h3>
                  <ul
                    aria-label={`${PLAYER_ROLE_LABELS[role]}, with what each cost`}
                    {...stylex.props(styles.list)}
                  >
                    {inRole.map((entry) => {
                      const index = place;
                      place += 1;
                      return (
                        <Row
                          key={entry.player.id}
                          index={index}
                          name={entry.player.name}
                          detail={entry.player.overseas ? "Overseas" : "Indian"}
                          amountLabel="Bought for"
                          amount={
                            entry.amountLakhs === null
                              ? "Not recorded"
                              : formatLakhs(entry.amountLakhs)
                          }
                        />
                      );
                    })}
                  </ul>
                </section>
              );
            })
          )}
        </div>
      );
    }
  }
}
