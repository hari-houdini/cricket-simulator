import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";
import { useId } from "react";

import {
  SQUAD_SIZE,
  STARTING_PURSE_LAKHS,
} from "../../shared/const/auction.const";
import { base } from "../../shared/const/stage-base.styles";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Auction } from "../../shared/types/auction.types";
import type { Owner } from "../../shared/types/lobby.types";
import {
  describeOwnerStatus,
  isOut,
  type OwnerStatus,
  ownerStatus,
} from "../../shared/utils/auction-room";
import { formatLakhs } from "../../shared/utils/format-money";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { lobbyAdmin } from "../../shared/utils/lobby-room";
import { teamStyle } from "../../shared/utils/team-style";
import type { OpenStageTarget, StageTarget } from "./auction-stage.types";
import { styles } from "./OwnerList.styles";

/** How the owners are drawn. */
export type OwnerForm = "cards" | "chips" | "rail" | "tiles";

/** The props for {@link OwnerList}. */
type OwnerListProps = {
  /** The auction as last read. */
  readonly auction: Auction;
  /** The lobby's owners, for franchises and the admin. */
  readonly owners: readonly Owner[];
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** What the open drawer shows. */
  readonly active: StageTarget | null;
  /** Opens a drawer. */
  readonly onOpen: OpenStageTarget;
  /** Which form to draw. */
  readonly form: OwnerForm;
  /** The heading text. Defaults to "Owners". */
  readonly heading?: string;
};

/** One owner with everything a form needs to draw them. */
type Row = {
  readonly guestId: string;
  readonly name: string;
  readonly franchiseId: string | null;
  readonly abbreviation: string;
  readonly franchise: string | null;
  readonly purseLakhs: number;
  readonly squadCount: number;
  readonly status: OwnerStatus;
  readonly statusText: string;
  readonly shortStatus: string | null;
  readonly isYou: boolean;
  readonly isAdmin: boolean;
  readonly out: boolean;
  readonly leading: boolean;
  readonly fill: number;
};

/**
 * A word for the owner's state where space is tight, or `null` when there is nothing to flag.
 *
 * @param status - The owner's status.
 * @returns A word such as "Leading" or "Out".
 */
function shortStatus(status: OwnerStatus): string | null {
  switch (status) {
    case "leading":
      return "Leading";
    case "squad-full":
      return "Out · full";
    case "purse-spent":
      return "Out · broke";
    case "priced-out":
      return "Priced out";
    default:
      return null;
  }
}

/**
 * Joins the auction's purses to the lobby's owners.
 *
 * @param auction - The auction as last read.
 * @param owners - The lobby's owners.
 * @param guestId - The viewer.
 * @returns One row per owner, in the auction's order.
 */
function rowsFor(
  auction: Auction,
  owners: readonly Owner[],
  guestId: string,
): readonly Row[] {
  const admin = lobbyAdmin(owners);
  return auction.purses.map((purse) => {
    const franchiseId =
      owners.find((owner) => owner.guestId === purse.guestId)?.franchiseId ??
      null;
    const status = ownerStatus(auction, purse);
    return {
      guestId: purse.guestId,
      name: purse.displayName,
      franchiseId,
      abbreviation: franchiseId ? franchiseAbbreviation(franchiseId) : "—",
      franchise: franchiseId ? franchiseName(franchiseId) : null,
      purseLakhs: purse.purseLakhs,
      squadCount: purse.squad.length,
      status,
      statusText: describeOwnerStatus(status, purse.squad.length),
      shortStatus: shortStatus(status),
      isYou: purse.guestId === guestId,
      isAdmin: admin?.guestId === purse.guestId,
      out: isOut(status),
      leading: status === "leading",
      fill: Math.min(1, purse.purseLakhs / STARTING_PURSE_LAKHS),
    };
  });
}

/**
 * The squad as fifteen small places, filled in the owner's colour. Decorative: the count is
 * always in words beside it.
 *
 * @param props.count - How many places are filled.
 * @returns The row of places.
 */
function Pips({ count }: { readonly count: number }) {
  return (
    <span aria-hidden="true" {...stylex.props(styles.pips)}>
      {Array.from({ length: SQUAD_SIZE }, (_, index) => (
        <span
          // The places never reorder, so the position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed list of places
          key={index}
          {...stylex.props(styles.pip, index < count && styles.pipOn)}
        />
      ))}
    </span>
  );
}

/**
 * The remaining purse as a bar.
 *
 * @param props.fill - The share of the starting purse left, from 0 to 1.
 * @returns The bar.
 */
function PurseBar({ fill }: { readonly fill: number }) {
  return (
    <span aria-hidden="true" {...stylex.props(styles.track)}>
      <span
        style={{ "--fill": String(fill) } as CSSProperties}
        {...stylex.props(styles.fill)}
      />
    </span>
  );
}

/**
 * The franchise abbreviation as a team-colour badge. A screen reader gets the full name.
 *
 * @param props.row - The owner.
 * @returns The badge.
 */
function TeamBadge({ row }: { readonly row: Row }) {
  return (
    <span {...stylex.props(base.badge)}>
      {row.abbreviation}
      {row.franchise ? (
        <span {...stylex.props(visuallyHidden.hidden)}> {row.franchise}</span>
      ) : null}
    </span>
  );
}

/**
 * The name with its Admin and You tags.
 *
 * @param props.row - The owner.
 * @returns The name row.
 */
function NameRow({
  row,
  stacked = false,
}: {
  readonly row: Row;
  /** Put the tags on a line of their own that is always reserved, so tiles stay one size. */
  readonly stacked?: boolean;
}) {
  if (stacked) {
    return (
      <span {...stylex.props(styles.stackedName)}>
        <strong {...stylex.props(styles.name, styles.nameOneLine)}>
          {row.name}
        </strong>
        <span {...stylex.props(styles.tagLine)}>
          {row.isAdmin ? <span {...stylex.props(base.tag)}>Admin</span> : null}
          {row.isYou ? <span {...stylex.props(base.tag)}>You</span> : null}
        </span>
      </span>
    );
  }
  return (
    <span {...stylex.props(styles.nameRow)}>
      <strong {...stylex.props(styles.name)}>{row.name}</strong>
      {row.isAdmin ? <span {...stylex.props(base.tag)}>Admin</span> : null}
      {row.isYou ? <span {...stylex.props(base.tag)}>You</span> : null}
    </span>
  );
}

/**
 * Every owner in the auction: their franchise, an Admin and You tag, the purse left, the squad
 * built so far and whether they are still in. Each owner is a button that opens a drawer with
 * their squad, each player's role and the price paid. An owner who is out is dimmed and says
 * why in words.
 *
 * @param props - The auction, the owners, the viewer, the drawer handlers and the form.
 * @returns The owners.
 */
export function OwnerList({
  auction,
  owners,
  guestId,
  active,
  onOpen,
  form,
  heading = "Owners",
}: OwnerListProps) {
  const headingId = useId();
  const rows = rowsFor(auction, owners, guestId);

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} {...stylex.props(visuallyHidden.hidden)}>
        {heading}
      </h2>
      <ul
        {...stylex.props(
          styles.list,
          form === "cards" && styles.cardsGrid,
          form === "chips" && styles.chipsList,
          form === "chips" && styles.chipsWrap,
          form === "rail" && styles.railList,
          form === "tiles" && styles.tilesGrid,
        )}
      >
        {rows.map((row, index) => {
          const open =
            active?.kind === "owner" && active.guestId === row.guestId;
          const itemProps = stylex.props(
            styles.item,
            styles.delay(index),
            form === "chips" && styles.chipItem,
          );
          const hitProps = stylex.props(
            base.press,
            base.ring,
            form === "tiles" ? base.raised : base.raisedSm,
            styles.hit,
            open && styles.hitOpen,
            row.out && styles.out,
            row.isYou && styles.you,
            form === "tiles" && styles.clip,
            form === "chips" && styles.chip,
          );
          return (
            <li
              key={row.guestId}
              {...itemProps}
              style={{ ...itemProps.style, ...teamStyle(row.franchiseId) }}
            >
              {row.leading ? (
                <span
                  aria-hidden="true"
                  {...stylex.props(
                    styles.leadHalo,
                    form === "chips" && styles.haloChip,
                    form === "tiles" && styles.haloTile,
                  )}
                />
              ) : null}
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={(event) =>
                  onOpen(
                    { kind: "owner", guestId: row.guestId },
                    event.currentTarget,
                  )
                }
                {...hitProps}
              >
                {form === "cards" ? (
                  <span {...stylex.props(styles.cardBody)}>
                    <span {...stylex.props(styles.cardHead)}>
                      <TeamBadge row={row} />
                      <NameRow row={row} />
                    </span>
                    <span {...stylex.props(styles.cardPurse)}>
                      <span
                        {...stylex.props(styles.purse, styles.cardPurseFigure)}
                      >
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          Purse{" "}
                        </span>
                        {formatLakhs(row.purseLakhs)}
                      </span>
                      <span {...stylex.props(styles.muted, base.num)}>
                        {row.squadCount} of {SQUAD_SIZE}
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          {" "}
                          players
                        </span>
                      </span>
                    </span>
                    <PurseBar fill={row.fill} />
                    <Pips count={row.squadCount} />
                    <span {...stylex.props(styles.status)}>
                      {row.statusText}
                    </span>
                  </span>
                ) : null}

                {form === "chips" ? (
                  <>
                    <TeamBadge row={row} />
                    <span {...stylex.props(styles.chipText)}>
                      <NameRow row={row} />
                      <span {...stylex.props(styles.muted, base.num)}>
                        {formatLakhs(row.purseLakhs)}
                        {row.shortStatus ? ` · ${row.shortStatus}` : ""}
                      </span>
                    </span>
                  </>
                ) : null}

                {form === "rail" ? (
                  <span {...stylex.props(styles.rail)}>
                    <TeamBadge row={row} />
                    <span {...stylex.props(styles.railMain)}>
                      <NameRow row={row} />
                      <span {...stylex.props(styles.status)}>
                        {row.statusText}
                      </span>
                    </span>
                    <span {...stylex.props(styles.railEnd)}>
                      <span {...stylex.props(styles.purse)}>
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          Purse{" "}
                        </span>
                        {formatLakhs(row.purseLakhs)}
                      </span>
                      <span {...stylex.props(styles.muted, base.num)}>
                        {row.squadCount} of {SQUAD_SIZE}
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          {" "}
                          players
                        </span>
                      </span>
                    </span>
                    <span {...stylex.props(styles.railBar)}>
                      <PurseBar fill={row.fill} />
                    </span>
                  </span>
                ) : null}

                {form === "tiles" ? (
                  <span {...stylex.props(styles.tile)}>
                    <span
                      aria-hidden="true"
                      {...stylex.props(styles.watermark)}
                    >
                      {row.abbreviation}
                    </span>
                    <span {...stylex.props(styles.tileTop)}>
                      <TeamBadge row={row} />
                      <NameRow row={row} stacked />
                    </span>
                    <span {...stylex.props(styles.tileBottom)}>
                      <span
                        {...stylex.props(styles.purse, styles.cardPurseFigure)}
                      >
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          Purse{" "}
                        </span>
                        {formatLakhs(row.purseLakhs)}
                      </span>
                      <Pips count={row.squadCount} />
                      <span {...stylex.props(styles.status)}>
                        <span {...stylex.props(visuallyHidden.hidden)}>
                          {row.squadCount} of {SQUAD_SIZE} players.{" "}
                        </span>
                        {row.statusText}
                      </span>
                    </span>
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
