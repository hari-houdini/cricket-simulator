"use client";

import * as stylex from "@stylexjs/stylex";

import type { Auction } from "../../shared/types/auction.types";
import type { DrawerTarget } from "./AuctionDrawer.types";
import { ChevronRight } from "./AuctionIcons";
import { styles } from "./ScoreTiles.styles";

/** The props for {@link ScoreTiles}. */
type ScoreTilesProps = {
  /** The auction as last read. */
  readonly auction: Auction;
  /** What the open drawer shows, or `null` when none is open. */
  readonly active: DrawerTarget | null;
  /** Opens a drawer, handing over the control so focus can return to it. */
  readonly onOpen: (target: DrawerTarget, opener: HTMLElement) => void;
};

/**
 * The auction's scoreboard: Sold, Unsold and Left as three flip tiles, and the
 * bid log below them. Each is a button that opens a drawer (a side drawer on a
 * wide screen, a bottom sheet on a phone) with the players behind the number.
 * The buttons say they open a dialog, and `aria-expanded` follows the drawer.
 *
 * @param props - The auction, the open drawer and the open handler.
 * @returns The tiles and the bid log button.
 */
export function ScoreTiles({ auction, active, onOpen }: ScoreTilesProps) {
  const tiles = [
    { kind: "sold", label: "Sold", count: auction.sold.length },
    { kind: "unsold", label: "Unsold", count: auction.unsold.length },
    { kind: "left", label: "Left", count: auction.remaining },
  ] as const;

  return (
    <div>
      <ul {...stylex.props(styles.tiles)}>
        {tiles.map((tile, index) => (
          <li key={tile.kind}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={active?.kind === tile.kind}
              onClick={(event) =>
                onOpen({ kind: tile.kind }, event.currentTarget)
              }
              {...stylex.props(
                styles.tile,
                styles.delay(index),
                active?.kind === tile.kind && styles.active,
              )}
            >
              <span {...stylex.props(styles.number)}>{tile.count}</span>
              <span {...stylex.props(styles.label)}>
                {tile.label}
                <ChevronRight />
              </span>
              <span aria-hidden="true" {...stylex.props(styles.seam)} />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={active?.kind === "log"}
        onClick={(event) => onOpen({ kind: "log" }, event.currentTarget)}
        {...stylex.props(styles.log, active?.kind === "log" && styles.active)}
      >
        <span>Bid log</span>
        <span {...stylex.props(styles.count)}>
          <span {...stylex.props(styles.pill)}>{auction.log.length}</span>
          <ChevronRight />
        </span>
      </button>
    </div>
  );
}
