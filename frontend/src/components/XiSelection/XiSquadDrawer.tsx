"use client";

import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import type { Player } from "../../shared/types/player.types";
import { teamStyle } from "../../shared/utils/team-style";
import {
  addBlock,
  type XiAddBlock,
  type XiDraft,
} from "../../shared/utils/xi-draft";
import { StageDrawer } from "../AuctionStage/StageDrawer";
import { XiPlayerMarks } from "./XiPlayerMarks";
import { styles } from "./XiSelection.styles";

/** The words for why a player cannot be added. */
const ADD_BLOCK_TEXT = {
  full: "The XI already has 11 players.",
  "overseas-cap": "The XI already has 4 overseas players.",
} as const satisfies Record<XiAddBlock, string>;

/** The font variables the page shell defines, which a portalled drawer has to be handed. */
const FONT_VARIABLES = [
  "--font-red-hat-display",
  "--font-red-hat-text",
] as const;

/** The props for {@link XiSquadDrawer}. */
type XiSquadDrawerProps = {
  /** The whole squad. */
  readonly players: readonly Player[];
  /** The XI being built. */
  readonly draft: XiDraft;
  /** The control that opened the drawer. */
  readonly opener: HTMLElement | null;
  /** The owner's franchise, so the drawer wears the same colour as the screen. */
  readonly franchiseId: string | null;
  readonly onClose: () => void;
  readonly onAdd: (id: string) => void;
  readonly onRemove: (id: string) => void;
  readonly onImpact: (id: string) => void;
};

/**
 * The squad in a drawer. Each player is a row with their state (in the XI, impact
 * player, or on the bench) and the actions that apply: add, remove, or name as
 * the impact player. A refused add says why, in words, beside the disabled button.
 *
 * @param props - The squad, the draft and the handlers.
 * @returns The drawer.
 */
export function XiSquadDrawer(props: XiSquadDrawerProps) {
  const { players, draft } = props;
  // A portal leaves the page's custom properties behind, so the fonts and the team colour are
  // carried over by value.
  const computed = props.opener ? getComputedStyle(props.opener) : null;
  const carried = {
    ...Object.fromEntries(
      FONT_VARIABLES.map((name) => [
        name,
        computed?.getPropertyValue(name) ?? "",
      ]),
    ),
    ...teamStyle(props.franchiseId),
  } as CSSProperties;
  return (
    <StageDrawer
      title="Your squad"
      opener={props.opener}
      onClose={props.onClose}
      fonts={carried}
    >
      <p {...stylex.props(styles.hint)}>
        {draft.order.length} of 11 picked. Add players to the end of the batting
        order, then drag them into place on the main screen.
      </p>
      <ul {...stylex.props(styles.drawerList)}>
        {players.map((player) => {
          const inXi = draft.order.includes(player.id);
          const isImpact = draft.impactId === player.id;
          const block = inXi ? null : addBlock(draft, players, player.id);
          const state = inXi
            ? `In the XI, position ${draft.order.indexOf(player.id) + 1}`
            : isImpact
              ? "Impact player"
              : "On the bench";
          return (
            <li
              key={player.id}
              {...stylex.props(styles.drawerRow, inXi && styles.drawerRowIn)}
            >
              <div {...stylex.props(styles.drawerWho)}>
                <span {...stylex.props(styles.name)}>{player.name}</span>
                <XiPlayerMarks player={player} />
                <span {...stylex.props(styles.hint)}>{state}</span>
              </div>
              <div {...stylex.props(styles.drawerActions)}>
                {inXi ? (
                  <button
                    type="button"
                    aria-label={`Remove ${player.name} from the XI`}
                    onClick={() => props.onRemove(player.id)}
                    {...stylex.props(styles.pillBtn)}
                  >
                    Remove
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      aria-pressed={isImpact}
                      aria-label={`Impact player: ${player.name}`}
                      onClick={() => props.onImpact(player.id)}
                      {...stylex.props(
                        styles.pillBtn,
                        isImpact && styles.pillOn,
                      )}
                    >
                      Impact
                    </button>
                    <button
                      type="button"
                      aria-disabled={block !== null}
                      aria-label={`Add ${player.name} to the XI`}
                      onClick={() => {
                        if (block === null) {
                          props.onAdd(player.id);
                        }
                      }}
                      {...stylex.props(
                        styles.pillBtn,
                        block === null ? styles.pillAdd : styles.pillOff,
                      )}
                    >
                      Add
                    </button>
                  </>
                )}
              </div>
              {block !== null ? (
                <p {...stylex.props(styles.why)}>{ADD_BLOCK_TEXT[block]}</p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </StageDrawer>
  );
}
