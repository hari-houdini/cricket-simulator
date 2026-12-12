"use client";

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { XI_MAX_OVERSEAS } from "../../shared/const/squad.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Player } from "../../shared/types/player.types";
import { describeSubstitutionBlock } from "../../shared/utils/describe-api-error";
import { substitutionBlock } from "../../shared/utils/squad-rules";
import { xiProgress } from "../../shared/utils/xi-composition";
import { Drawer } from "../Drawer/Drawer";
import { styles } from "./SubstitutionSheet.styles";
import type { SubstitutionSheetProps } from "./SubstitutionSheet.types";

/** The short and the long name of each role. */
const ROLE: Record<Player["role"], { short: string; long: string }> = {
  batter: { short: "BAT", long: "Batter" },
  "wicket-keeper": { short: "WK", long: "Wicket-keeper" },
  "all-rounder": { short: "AR", long: "All-rounder" },
  bowler: { short: "BWL", long: "Bowler" },
};

/** A swap the owner has set up and not yet locked. */
type Swap = { readonly outId: string; readonly inId: string };

/**
 * The time left as `1:30`.
 *
 * @param seconds - Whole seconds.
 * @returns Minutes, a colon and two-digit seconds.
 */
function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * A player's row in a pick list: the role, the name, and the badges.
 *
 * @param props - The player, the XI captain and vice-captain ids, and the extras.
 * @returns The row's cells.
 */
function PlayerCells({
  player,
  tag,
  mark,
}: {
  readonly player: Player;
  readonly tag: "C" | "VC" | null;
  readonly mark: "out" | "new" | null;
}) {
  return (
    <>
      <span aria-hidden="true" {...stylex.props(styles.role)}>
        {ROLE[player.role].short}
      </span>
      <span {...stylex.props(styles.pn)}>
        <span {...stylex.props(visuallyHidden.hidden)}>
          {ROLE[player.role].long},{" "}
        </span>
        {player.name}
      </span>
      {player.overseas ? (
        <abbr title="Overseas" {...stylex.props(styles.badge)}>
          OS
        </abbr>
      ) : null}
      {tag ? (
        <abbr
          title={tag === "C" ? "Captain" : "Vice-captain"}
          {...stylex.props(styles.badge, styles.badgeCap)}
        >
          {tag}
        </abbr>
      ) : null}
      {mark ? (
        <em
          {...stylex.props(
            styles.mark,
            mark === "out" ? styles.markOut : styles.markIn,
          )}
        >
          {mark === "out" ? "Out" : "New"}
        </em>
      ) : null}
    </>
  );
}

/**
 * The owner's one substitution, from the diagonal-pill prototype. Two lists, take a player out of
 * the XI and bring one in from the bench, with the lineup rules updating as they choose. The
 * captain and vice-captain stay in, and a swap that would break a rule says which and cannot be
 * picked. The swap then has to be locked in a second step that says it cannot be undone. Leaving
 * the sheet, or running out of time, leaves the substitution unused.
 *
 * @param props - The squad, the lobby's round, the opener, the pending flag, the time left, and the handlers.
 * @returns A drawer with the two lists, the rules and the lock step.
 */
export function SubstitutionSheet({
  squad,
  round,
  opener,
  pending,
  seconds,
  onConfirm,
  onCancel,
}: SubstitutionSheetProps) {
  const [outId, setOutId] = useState<string | null>(null);
  const [swap, setSwap] = useState<Swap | null>(null);
  const [confirming, setConfirming] = useState(false);
  const xi = squad.startingXi;
  const byId = new Map(squad.players.map((player) => [player.id, player]));
  const savedIds = new Set(xi?.playerIds ?? []);
  const currentIds = (xi?.playerIds ?? []).map((id) =>
    swap && id === swap.outId ? swap.inId : id,
  );
  const lineup = currentIds
    .map((id) => byId.get(id))
    .filter((player): player is Player => player !== undefined);
  const bench = squad.players.filter(
    (player) => !currentIds.includes(player.id),
  );
  const progress = xiProgress(lineup);

  /**
   * Why a bench player cannot take the chosen place, or null when they can.
   *
   * @param inId - The bench player.
   * @returns A sentence, or null.
   */
  function reasonFor(inId: string): string | null {
    if (outId === null) {
      return null;
    }
    const block = substitutionBlock({
      squad: squad.players,
      startingXi: xi,
      substitutionUsed: squad.substitutionUsed,
      round,
      outPlayerId: outId,
      inPlayerId: inId,
    });
    return block ? describeSubstitutionBlock(block) : null;
  }

  /** Steps back from the lock question, or leaves the sheet. */
  function back() {
    if (confirming) {
      setConfirming(false);
      return;
    }
    onCancel();
  }

  const outPlayer = outId ? byId.get(outId) : undefined;
  const changed = swap !== null;
  const swapOut = swap ? byId.get(swap.outId) : undefined;
  const swapIn = swap ? byId.get(swap.inId) : undefined;

  const footer = confirming ? (
    <>
      <p id="sub-sure" {...stylex.props(styles.warn)}>
        <strong {...stylex.props(styles.warnStrong)}>Lock this XI?</strong> You
        can’t substitute again in this lobby.
      </p>
      <div {...stylex.props(styles.two)}>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (swap) {
              onConfirm(swap.outId, swap.inId);
            }
          }}
          {...stylex.props(styles.btn, styles.primary)}
        >
          Yes, lock my XI
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          {...stylex.props(styles.btn)}
        >
          Keep editing
        </button>
      </div>
    </>
  ) : (
    <>
      <button
        type="button"
        aria-disabled={!changed}
        aria-describedby={changed ? undefined : "sub-lockwhy"}
        onClick={() => {
          if (changed) {
            setConfirming(true);
          }
        }}
        {...stylex.props(styles.btn, changed ? styles.primary : styles.off)}
      >
        Lock my XI
      </button>
      {changed ? null : (
        <p id="sub-lockwhy" {...stylex.props(styles.hint)}>
          Make at least one change to lock.
        </p>
      )}
    </>
  );

  return (
    <Drawer
      title="Make a substitution"
      opener={opener}
      onClose={back}
      closeLabel={confirming ? "Back" : "Cancel"}
      footer={footer}
    >
      <div {...stylex.props(styles.stack)}>
        <p {...stylex.props(styles.lead)}>
          Play is paused for everyone. You only get one substitution in this
          lobby, so lock your XI when you’re done.
        </p>
        <p {...stylex.props(styles.clock)}>
          Time left <b {...stylex.props(styles.clockTime)}>{clock(seconds)}</b>
        </p>

        <section aria-labelledby="sub-s1" {...stylex.props(styles.section)}>
          <h3 id="sub-s1" {...stylex.props(styles.h3)}>
            1. Take a player out
          </h3>
          <p {...stylex.props(styles.hint)}>
            {changed
              ? "One change per substitution. Undo it to pick someone else."
              : "Captain and vice-captain stay in."}
          </p>
          <ul {...stylex.props(styles.picks)}>
            {lineup.map((player) => {
              const protectedPlayer =
                player.id === xi?.captainId || player.id === xi?.viceCaptainId;
              const off = protectedPlayer || changed;
              const pressed = outId === player.id;
              const isNew = !savedIds.has(player.id);
              return (
                <li key={player.id}>
                  <button
                    type="button"
                    aria-pressed={pressed}
                    aria-disabled={off}
                    onClick={() => {
                      if (!off) {
                        setOutId(pressed ? null : player.id);
                      }
                    }}
                    {...stylex.props(
                      styles.pk,
                      pressed && styles.pkPressed,
                      off && styles.pkOff,
                    )}
                  >
                    <PlayerCells
                      player={player}
                      tag={
                        player.id === xi?.captainId
                          ? "C"
                          : player.id === xi?.viceCaptainId
                            ? "VC"
                            : null
                      }
                      mark={pressed ? "out" : isNew ? "new" : null}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="sub-s2" {...stylex.props(styles.section)}>
          <h3 id="sub-s2" {...stylex.props(styles.h3)}>
            2. Bring a player in from the bench
          </h3>
          <p {...stylex.props(styles.hint)}>
            {outPlayer
              ? `Taking out ${outPlayer.name}.`
              : "Choose who goes out first."}
          </p>
          <ul {...stylex.props(styles.picks)}>
            {bench.map((player) => {
              const why = reasonFor(player.id);
              const off = outId === null || why !== null || changed;
              return (
                <li key={player.id}>
                  <button
                    type="button"
                    aria-disabled={off}
                    aria-describedby={why ? `sub-why-${player.id}` : undefined}
                    onClick={() => {
                      if (!off && outId !== null) {
                        setSwap({ outId, inId: player.id });
                        setOutId(null);
                      }
                    }}
                    {...stylex.props(styles.pk, off && styles.pkOff)}
                  >
                    <PlayerCells player={player} tag={null} mark={null} />
                    {why ? (
                      <span
                        id={`sub-why-${player.id}`}
                        {...stylex.props(styles.why)}
                      >
                        {why}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="sub-s3" {...stylex.props(styles.section)}>
          <h3 id="sub-s3" {...stylex.props(styles.h3)}>
            Your changes
          </h3>
          {swapIn && swapOut ? (
            <>
              <ul {...stylex.props(styles.changes)}>
                <li>
                  <b {...stylex.props(styles.changeName)}>{swapIn.name}</b> in
                  for <b {...stylex.props(styles.changeName)}>{swapOut.name}</b>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => setSwap(null)}
                {...stylex.props(styles.quiet)}
              >
                Undo last change
              </button>
            </>
          ) : (
            <p {...stylex.props(styles.hint)}>No changes yet.</p>
          )}
        </section>

        <dl aria-label="Lineup rules" {...stylex.props(styles.rules)}>
          {progress.roles.map((role) => (
            <div
              key={role.role}
              {...stylex.props(styles.rule, !role.met && styles.ruleBroken)}
            >
              <dt {...stylex.props(styles.dt)}>
                {role.role === "batter"
                  ? "Batters"
                  : role.role === "wicket-keeper"
                    ? "Keepers"
                    : role.role === "all-rounder"
                      ? "All-rounders"
                      : "Bowlers"}
              </dt>
              <dd {...stylex.props(styles.dd)}>
                {role.have} · min {role.need}
              </dd>
            </div>
          ))}
          <div
            {...stylex.props(
              styles.rule,
              !progress.overseasOk && styles.ruleBroken,
            )}
          >
            <dt {...stylex.props(styles.dt)}>Overseas</dt>
            <dd {...stylex.props(styles.dd)}>
              {progress.overseas} · max {XI_MAX_OVERSEAS}
            </dd>
          </div>
        </dl>
      </div>
    </Drawer>
  );
}
