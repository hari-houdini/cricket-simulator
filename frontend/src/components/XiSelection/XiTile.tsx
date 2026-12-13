"use client";

import * as stylex from "@stylexjs/stylex";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";

import type { Player } from "../../shared/types/player.types";
import { XiPlayerMarks } from "./XiPlayerMarks";
import { positionBadge } from "./XiSelection.const";
import { styles } from "./XiSelection.styles";

/** The props for {@link XiTile}. */
type XiTileProps = {
  /** The player in this place. */
  readonly player: Player;
  /** Batting position from 1, or null for the impact player. */
  readonly position: number | null;
  readonly isCaptain: boolean;
  readonly isViceCaptain: boolean;
  /** True when the game, not the owner, chose this player. */
  readonly isAuto: boolean;
  /** True while this tile is picked up by tap or keyboard. */
  readonly held: boolean;
  /** True while this tile is being dragged. */
  readonly dragging: boolean;
  /** True when a held or dragged tile would land here. */
  readonly drop: boolean;
  /** Pointer offset while dragging, in pixels. */
  readonly offset: { readonly x: number; readonly y: number } | null;
  /** True once the XI is locked: the tile is read-only. */
  readonly locked: boolean;
  /** Registers the tile's element so a drag can measure it. */
  readonly register: (id: string, element: HTMLLIElement | null) => void;
  /** Picks the tile up (tap or Space), or drops it where it is. */
  readonly onToggleHold: (id: string) => void;
  /** Starts a pointer drag from the grip. */
  readonly onDragStart: (
    id: string,
    event: PointerEvent<HTMLButtonElement>,
  ) => void;
  /** Follows the pointer. */
  readonly onDragMove: (event: PointerEvent<HTMLButtonElement>) => void;
  /** Drops the tile. */
  readonly onDragEnd: (event: PointerEvent<HTMLButtonElement>) => void;
  /** Moves a held tile by a step (arrow keys). */
  readonly onStep: (id: string, step: number) => void;
  /** Cancels a pick-up (Escape). */
  readonly onCancel: () => void;
  /** Drops a held tile onto this tile's place (tap-to-place). */
  readonly onPlaceHere: (id: string) => void;
  /** True when some other tile is held, so tapping this one places it. */
  readonly placing: boolean;
  readonly onCaptain: (id: string) => void;
  readonly onVice: (id: string) => void;
  readonly onRemove: (id: string) => void;
};

/**
 * One place in the batting order. The grip drags the tile with a pointer, or
 * picks it up with a tap or Space so arrows (or a tap on another place) can move
 * it, so reordering never needs a drag (WCAG 2.5.7). Captain and vice-captain are
 * toggles with `aria-pressed`. Remove sends the player back to the squad.
 *
 * @param props - The player, state flags and handlers.
 * @returns A list item.
 */
export function XiTile(props: XiTileProps) {
  const { player, position } = props;
  const label =
    position === null ? "Impact player" : `Batting position ${position}`;
  const style: CSSProperties | undefined =
    props.dragging && props.offset
      ? { transform: `translate(${props.offset.x}px, ${props.offset.y}px)` }
      : undefined;

  /**
   * Keyboard moves on the grip: Space or Enter picks up or drops, arrows step,
   * Home and End jump, Escape cancels.
   *
   * @param event - The key press.
   */
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!props.held) {
      return;
    }
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowLeft: -1,
      ArrowDown: 1,
      ArrowRight: 1,
      Home: -99,
      End: 99,
    };
    const step = steps[event.key];
    if (step !== undefined) {
      event.preventDefault();
      props.onStep(player.id, step);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      props.onCancel();
    }
  };

  return (
    <li
      ref={(element) => props.register(player.id, element)}
      style={style}
      {...stylex.props(
        styles.tile,
        position === null && styles.tileImpact,
        props.held && styles.tileHeld,
        props.dragging && styles.tileDragging,
        props.drop && styles.tileDrop,
      )}
    >
      <span aria-hidden="true" {...stylex.props(styles.number)}>
        {positionBadge(position)}
      </span>
      <span aria-hidden="true" {...stylex.props(styles.badge)}>
        {positionBadge(position)}
      </span>
      <div {...stylex.props(styles.who)}>
        <span {...stylex.props(styles.name)}>
          <span {...stylex.props(styles.hiddenText)}>{label}: </span>
          {player.name}
        </span>
        <span {...stylex.props(styles.marks)}>
          <XiPlayerMarks player={player} />
          {props.isCaptain ? (
            <span {...stylex.props(styles.tag)}>C</span>
          ) : null}
          {props.isViceCaptain ? (
            <span {...stylex.props(styles.tag)}>VC</span>
          ) : null}
          {props.isAuto ? (
            <span {...stylex.props(styles.tag, styles.tagAuto)}>Auto</span>
          ) : null}
        </span>
        <span {...stylex.props(styles.hiddenText)}>
          {player.role.replace("-", " ")},{" "}
          {player.overseas
            ? "overseas"
            : player.category === "uncapped"
              ? "uncapped Indian"
              : "Indian capped"}
          {props.isCaptain ? ", captain" : ""}
          {props.isViceCaptain ? ", vice-captain" : ""}
          {props.isAuto ? ", chosen by the game" : ""}
        </span>
      </div>
      {!props.locked ? (
        <>
          {position !== null ? (
            <button
              type="button"
              aria-pressed={props.held}
              aria-label={`${props.held ? "Drop" : "Move"} ${player.name}. ${label}.`}
              onPointerDown={(event) => props.onDragStart(player.id, event)}
              onPointerMove={props.onDragMove}
              onPointerUp={props.onDragEnd}
              onPointerCancel={props.onDragEnd}
              onClick={() => props.onToggleHold(player.id)}
              onKeyDown={onKeyDown}
              {...stylex.props(styles.grip, props.held && styles.gripHeld)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                aria-hidden="true"
                focusable="false"
              >
                <g fill="currentColor">
                  <circle cx="6" cy="4" r="1.6" />
                  <circle cx="12" cy="4" r="1.6" />
                  <circle cx="6" cy="9" r="1.6" />
                  <circle cx="12" cy="9" r="1.6" />
                  <circle cx="6" cy="14" r="1.6" />
                  <circle cx="12" cy="14" r="1.6" />
                </g>
              </svg>
            </button>
          ) : null}
          <div {...stylex.props(styles.actions)}>
            {position !== null ? (
              <>
                <button
                  type="button"
                  aria-pressed={props.isCaptain}
                  aria-label={`Captain: ${player.name}`}
                  onClick={() => props.onCaptain(player.id)}
                  {...stylex.props(
                    styles.small,
                    props.isCaptain && styles.smallOn,
                  )}
                >
                  C
                </button>
                <button
                  type="button"
                  aria-pressed={props.isViceCaptain}
                  aria-label={`Vice-captain: ${player.name}`}
                  onClick={() => props.onVice(player.id)}
                  {...stylex.props(
                    styles.small,
                    props.isViceCaptain && styles.smallOn,
                  )}
                >
                  VC
                </button>
              </>
            ) : null}
            <button
              type="button"
              aria-label={`Remove ${player.name} from ${position === null ? "impact player" : "the XI"}`}
              onClick={() => props.onRemove(player.id)}
              {...stylex.props(styles.small)}
            >
              ✕
            </button>
          </div>
          {props.placing && !props.held ? (
            <button
              type="button"
              onClick={() => props.onPlaceHere(player.id)}
              {...stylex.props(styles.placeHere)}
            >
              <span {...stylex.props(styles.hiddenText)}>
                Place the held player at {label}
              </span>
            </button>
          ) : null}
        </>
      ) : null}
    </li>
  );
}
