"use client";

import * as stylex from "@stylexjs/stylex";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { XI_SELECTION_SECONDS, XI_SIZE } from "../../shared/const/squad.const";
import type { Squad } from "../../shared/types/squad.types";
import { describeXiBlock } from "../../shared/utils/describe-api-error";
import { createSeededRandom } from "../../shared/utils/seeded-random";
import { teamStyle } from "../../shared/utils/team-style";
import {
  xiCompositionBlock,
  xiProgress,
} from "../../shared/utils/xi-composition";
import {
  addToXi,
  autoFillDraft,
  draftFromSaved,
  moveInDraft,
  removeFromXi,
  toggleCaptain,
  toggleImpact,
  toggleViceCaptain,
  type XiDraft,
} from "../../shared/utils/xi-draft";
import { nearestTile } from "../../shared/utils/xi-order";
import type { StartingXiSelection } from "../SquadPicker/SquadPicker.types";
import { XiRules } from "./XiRules";
import { XI_LOW_SECONDS } from "./XiSelection.const";
import { styles } from "./XiSelection.styles";
import { XiSquadDrawer } from "./XiSquadDrawer";
import { XiTile } from "./XiTile";

/** The props for {@link XiSelection}. */
export type XiSelectionProps = {
  /** The owner's squad. A saved XI means it is locked. */
  readonly squad: Squad;
  /** True while a lock is in flight. */
  readonly pending: boolean;
  /** A refusal from the last lock, or null. */
  readonly error: string | null;
  /** Locks the XI. */
  readonly onLock: (selection: StartingXiSelection) => void;
  /** Seeds the timeout fill, so every client fills the same way. Use the lobby code and guest ID. */
  readonly seed: string;
  /** Seconds on the clock. Defaults to {@link XI_SELECTION_SECONDS}. */
  readonly seconds?: number;
  /** Owners who have not locked yet, shown once this owner has locked. */
  readonly waitingOn?: number;
  /** The owner's franchise, whose colour tints the tiles, pills and glass. Neutral when null. */
  readonly franchiseId?: string | null;
};

/** What a pointer drag is doing. */
type Drag = {
  readonly id: string;
  readonly startX: number;
  readonly startY: number;
  readonly x: number;
  readonly y: number;
  readonly overId: string | null;
};

/**
 * Formats seconds as m:ss.
 *
 * @param total - Whole seconds.
 * @returns For example `1:05`.
 */
function clock(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * The starting XI screen. The owner builds a batting order of 11 tiles plus an
 * impact player, picking from the squad in a drawer, and reorders by dragging the
 * grip, by tapping it and then another place, or with the keyboard. A 2:00 clock
 * runs; if it ends first, the game fills the empty places at random (seeded) and
 * locks the XI. Nothing is final until it is locked.
 *
 * @param props - The squad, handlers and seed.
 * @returns The screen.
 */
export function XiSelection({
  squad,
  pending,
  error,
  onLock,
  seed,
  seconds = XI_SELECTION_SECONDS,
  waitingOn,
  franchiseId = null,
}: XiSelectionProps) {
  const players = squad.players;
  const locked = squad.startingXi !== null;
  const [draft, setDraft] = useState<XiDraft>(() =>
    draftFromSaved(squad.startingXi),
  );
  const [autoIds, setAutoIds] = useState<readonly string[]>([]);
  const [held, setHeld] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [left, setLeft] = useState(seconds);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [message, setMessage] = useState("");
  const tiles = useRef(new Map<string, HTMLLIElement>());
  const moved = useRef(false);
  const fired = useRef(false);

  const byId = (id: string) => players.find((player) => player.id === id);
  const xi = draft.order.flatMap((id) => byId(id) ?? []);
  const progress = xiProgress(xi);
  const block = xiCompositionBlock(xi);
  const missing = XI_SIZE - draft.order.length;
  const ready =
    missing === 0 &&
    block === null &&
    draft.captainId !== null &&
    draft.viceCaptainId !== null;

  /**
   * Why the lock is off, in words.
   *
   * @returns The reason, or null when the XI can be locked.
   */
  const whyNot = (): string | null => {
    if (missing > 0) {
      return `Pick ${missing} more ${missing === 1 ? "player" : "players"}.`;
    }
    if (block !== null) {
      return describeXiBlock(block);
    }
    if (draft.captainId === null) {
      return "Choose a captain.";
    }
    if (draft.viceCaptainId === null) {
      return "Choose a vice-captain.";
    }
    return null;
  };

  /**
   * Locks a finished draft.
   *
   * @param next - The draft to send.
   */
  const lock = useCallback(
    (next: XiDraft) => {
      if (next.captainId === null || next.viceCaptainId === null) {
        return;
      }
      onLock({
        playerIds: [...next.order],
        captainId: next.captainId,
        viceCaptainId: next.viceCaptainId,
        impactPlayerId: next.impactId,
      });
    },
    [onLock],
  );

  useEffect(() => {
    if (locked || left <= 0) {
      return;
    }
    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left, locked]);

  useEffect(() => {
    if (left > 0 || locked || fired.current) {
      return;
    }
    fired.current = true;
    const result = autoFillDraft(draft, players, createSeededRandom(seed));
    if (!result) {
      setMessage("Time is up, but this squad cannot make a legal XI.");
      return;
    }
    setDraft(result.draft);
    setAutoIds(result.autoIds);
    setMessage(
      `Time is up. The game filled ${result.autoIds.length} places and locked your XI.`,
    );
    lock(result.draft);
  }, [left, locked, draft, players, seed, lock]);

  /**
   * Registers or drops a tile's element.
   *
   * @param id - The player.
   * @param element - The element, or null on unmount.
   */
  const register = useCallback((id: string, element: HTMLLIElement | null) => {
    if (element) {
      tiles.current.set(id, element);
    } else {
      tiles.current.delete(id);
    }
  }, []);

  /**
   * Moves a player to a batting position and says so.
   *
   * @param id - The player.
   * @param index - The new position from 0.
   */
  const place = (id: string, index: number) => {
    const name = byId(id)?.name ?? "Player";
    setDraft((current) => moveInDraft(current, id, index));
    setMessage(
      `${name} moved to batting position ${Math.min(index, draft.order.length - 1) + 1} of ${draft.order.length}.`,
    );
  };

  const onDragStart = (id: string, event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    moved.current = false;
    setDrag({
      id,
      startX: event.clientX,
      startY: event.clientY,
      x: 0,
      y: 0,
      overId: null,
    });
  };

  const onDragMove = (event: PointerEvent<HTMLButtonElement>) => {
    setDrag((current) => {
      if (!current) {
        return current;
      }
      const x = event.clientX - current.startX;
      const y = event.clientY - current.startY;
      if (Math.abs(x) + Math.abs(y) > 6) {
        moved.current = true;
      }
      const centres = Array.from(tiles.current.entries())
        .filter(([key]) => key !== current.id && draft.order.includes(key))
        .map(([key, element]) => {
          const box = element.getBoundingClientRect();
          return {
            id: key,
            x: box.left + box.width / 2,
            y: box.top + box.height / 2,
          };
        });
      return {
        ...current,
        x,
        y,
        overId: moved.current
          ? nearestTile(centres, event.clientX, event.clientY)
          : null,
      };
    });
  };

  const onDragEnd = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag && moved.current && drag.overId !== null) {
      place(drag.id, draft.order.indexOf(drag.overId));
    }
    setDrag(null);
    // The click that follows a drag must not pick the tile up.
    window.setTimeout(() => {
      moved.current = false;
    }, 0);
  };

  const onToggleHold = (id: string) => {
    if (moved.current) {
      return;
    }
    if (held === id) {
      setHeld(null);
      setMessage(`${byId(id)?.name} dropped.`);
    } else {
      setHeld(id);
      setMessage(
        `${byId(id)?.name} picked up. Press an arrow key, or tap another place, to move. Escape cancels.`,
      );
    }
  };

  const onStep = (id: string, step: number) => {
    const index = draft.order.indexOf(id);
    place(id, Math.max(0, Math.min(draft.order.length - 1, index + step)));
  };

  const onPlaceHere = (targetId: string) => {
    if (held === null) {
      return;
    }
    place(held, draft.order.indexOf(targetId));
    setHeld(null);
  };

  const emptyCount = Math.max(0, XI_SIZE - draft.order.length);
  const impact = draft.impactId ? byId(draft.impactId) : undefined;
  const dropTarget = drag?.overId ?? null;
  const whyText = whyNot();
  const low = left <= XI_LOW_SECONDS;

  const tileProps = (id: string, position: number | null) => ({
    isCaptain: draft.captainId === id,
    isViceCaptain: draft.viceCaptainId === id,
    isAuto: autoIds.includes(id),
    held: held === id,
    dragging: drag?.id === id && moved.current,
    drop: dropTarget === id,
    offset: drag?.id === id ? { x: drag.x, y: drag.y } : null,
    locked,
    register,
    placing: held !== null,
    onToggleHold,
    onDragStart,
    onDragMove,
    onDragEnd,
    onStep,
    onCancel: () => {
      setHeld(null);
      setMessage("Move cancelled.");
    },
    onPlaceHere,
    onCaptain: (target: string) => setDraft((d) => toggleCaptain(d, target)),
    onVice: (target: string) => setDraft((d) => toggleViceCaptain(d, target)),
    onRemove: (target: string) => {
      setDraft((d) =>
        position === null ? { ...d, impactId: null } : removeFromXi(d, target),
      );
      setMessage(`${byId(target)?.name} removed.`);
    },
  });

  return (
    <div {...stylex.props(styles.screen)} style={teamStyle(franchiseId)}>
      <header {...stylex.props(styles.head)}>
        <p {...stylex.props(styles.kicker)}>Before the season</p>
        <p {...stylex.props(styles.lede)}>
          Build the batting order, then name an impact player. Nothing is final
          until you lock it.
        </p>
      </header>

      <section aria-labelledby="xi-rules" {...stylex.props(styles.card)}>
        <h3 id="xi-rules" {...stylex.props(styles.h2)}>
          Rules
        </h3>
        <XiRules progress={progress} />
      </section>

      <section aria-labelledby="xi-order" {...stylex.props(styles.card)}>
        <div {...stylex.props(styles.cardHead)}>
          <h3 id="xi-order" {...stylex.props(styles.h2)}>
            Batting order · {draft.order.length}/{XI_SIZE}
          </h3>
          {!locked ? (
            <button
              type="button"
              onClick={(event) => setOpener(event.currentTarget)}
              {...stylex.props(styles.open)}
            >
              Open squad
              <span {...stylex.props(styles.openCount)}>
                {players.length - draft.order.length} left
              </span>
            </button>
          ) : null}
        </div>
        {held !== null ? (
          <p {...stylex.props(styles.hint, styles.hintHeld)}>
            {byId(held)?.name} is picked up. Tap a place to put them there, or
            use the arrow keys. Escape cancels.
          </p>
        ) : (
          <p {...stylex.props(styles.hint)}>
            {locked
              ? "Your XI is locked."
              : "Drag the grip to reorder, or tap the grip and then a place."}
          </p>
        )}
        <ol {...stylex.props(styles.tiles)}>
          {draft.order.map((id, index) => {
            const player = byId(id);
            return player ? (
              <XiTile
                key={id}
                player={player}
                position={index + 1}
                {...tileProps(id, index + 1)}
              />
            ) : null;
          })}
          {Array.from({ length: emptyCount }, (_, index) => (
            <li
              key={`empty-${draft.order.length + index}`}
              {...stylex.props(styles.tile, styles.tileEmpty)}
            >
              <span {...stylex.props(styles.hint)}>
                <span {...stylex.props(styles.hiddenText)}>Empty </span>
                Position {draft.order.length + index + 1}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="xi-impact" {...stylex.props(styles.card)}>
        <h3 id="xi-impact" {...stylex.props(styles.h2)}>
          Impact player
        </h3>
        <ul {...stylex.props(styles.impactList)}>
          {impact ? (
            <XiTile
              player={impact}
              position={null}
              {...tileProps(impact.id, null)}
            />
          ) : (
            <li
              {...stylex.props(
                styles.tile,
                styles.tileEmpty,
                styles.tileImpact,
              )}
            >
              <span {...stylex.props(styles.hint)}>
                No impact player yet. Choose one from the bench in your squad.
              </span>
            </li>
          )}
        </ul>
      </section>

      {error ? (
        <p role="alert" {...stylex.props(styles.notice, styles.noticeError)}>
          {error}
        </p>
      ) : null}

      <div {...stylex.props(styles.dock)}>
        <div {...stylex.props(styles.timer)}>
          <span {...stylex.props(styles.clockWord)}>
            {locked ? "Locked" : "Time left"}
          </span>
          {!locked ? (
            <>
              <span
                role="timer"
                aria-label={`Time left ${clock(left)}`}
                {...stylex.props(styles.clock, low && styles.clockLow)}
              >
                {clock(left)}
              </span>
              <span aria-hidden="true" {...stylex.props(styles.barTrack)}>
                <span
                  {...stylex.props(styles.barFill, low && styles.barFillLow)}
                  style={{
                    transform: `scaleX(${left / XI_SELECTION_SECONDS})`,
                  }}
                />
              </span>
            </>
          ) : (
            <span {...stylex.props(styles.clock, styles.clockDone)}>✓</span>
          )}
        </div>
        {!locked ? (
          <>
            <p {...stylex.props(styles.lockWhy)}>
              {whyText ??
                (draft.impactId === null
                  ? "No impact player named. You can lock without one."
                  : "Ready to lock.")}
            </p>
            <button
              type="button"
              aria-disabled={!ready || pending}
              onClick={() => {
                if (ready && !pending) {
                  lock(draft);
                }
              }}
              {...stylex.props(
                styles.lock,
                (!ready || pending) && styles.lockOff,
              )}
            >
              {ready && !pending ? (
                <span aria-hidden="true" {...stylex.props(styles.lockSheen)} />
              ) : null}
              {pending ? "Locking…" : "Lock XI"}
            </button>
          </>
        ) : (
          <p {...stylex.props(styles.locked)}>
            Your XI is locked.{" "}
            {waitingOn && waitingOn > 0
              ? `Waiting for ${waitingOn} ${waitingOn === 1 ? "owner" : "owners"}. `
              : ""}
            The season starts when everyone has locked.
          </p>
        )}
      </div>

      <output aria-live="polite" {...stylex.props(styles.hiddenText)}>
        {message}
      </output>

      {opener ? (
        <XiSquadDrawer
          players={players}
          draft={draft}
          opener={opener}
          franchiseId={franchiseId}
          onClose={() => setOpener(null)}
          onAdd={(id) => {
            setDraft((d) => addToXi(d, players, id));
            setMessage(`${byId(id)?.name} added to the XI.`);
          }}
          onRemove={(id) => setDraft((d) => removeFromXi(d, id))}
          onImpact={(id) => setDraft((d) => toggleImpact(d, id))}
        />
      ) : null}
    </div>
  );
}
