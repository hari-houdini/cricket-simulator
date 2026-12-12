"use client";

import * as stylex from "@stylexjs/stylex";
import { useId, useState } from "react";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Lobby } from "../../shared/types/lobby.types";
import { lobbyAdmin } from "../../shared/utils/lobby-room";
import { teamAccent } from "../../shared/utils/team-accent";
import { styles } from "./LeagueDock.styles";
import type { LeagueDockProps } from "./LeagueDock.types";

/** Where the league stands, as far as the controls are concerned. */
type Run = "running" | "paused" | "skipping" | "complete";

/**
 * The two arrows of "skip", drawn as an icon. Decorative.
 *
 * @returns An SVG.
 */
function SkipIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 5l7 7-7 7" />
      <path d="M13 5l7 7-7 7" />
    </svg>
  );
}

/**
 * The swap arrows of "substitute", drawn as an icon. Decorative.
 *
 * @returns An SVG.
 */
function SwapIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 4L3 8l4 4" />
      <path d="M3 8h13" />
      <path d="M17 20l4-4-4-4" />
      <path d="M21 16H8" />
    </svg>
  );
}

/**
 * The line under the sub button that says why it can or cannot be pressed.
 *
 * @param input - Where the league is, whose sub it is, and whether it is used.
 * @returns A sentence.
 */
function subWhy(input: {
  readonly run: Run;
  readonly round: number;
  readonly used: boolean;
  readonly mine: boolean;
  readonly otherName: string | null;
}): string {
  if (input.used) {
    return "Substitution used. Each player gets one.";
  }
  if (input.run === "paused") {
    return input.mine
      ? "You are making your substitution."
      : `${input.otherName ?? "A player"} is making a substitution.`;
  }
  if (input.run === "skipping") {
    return "Not available while the league is skipped.";
  }
  if (input.run === "complete") {
    return "The league is over.";
  }
  if (input.round === 0) {
    return "Available after the first match.";
  }
  return "One substitution each, then your XI is locked.";
}

/**
 * The status line under a player's name in the players list.
 *
 * @param lobby - The lobby.
 * @param guestId - The player.
 * @returns For example `Voted to skip · Sub available`.
 */
function playerStatus(lobby: Lobby, guestId: string): string {
  const vote = lobby.skipVoters.includes(guestId)
    ? "Voted to skip"
    : "Hasn’t voted";
  const sub = lobby.substituting.includes(guestId)
    ? "Subbing now"
    : lobby.substitutions.some((record) => record.guestId === guestId)
      ? "Sub used"
      : "Sub available";
  return `${vote} · ${sub}`;
}

/**
 * The floating pill and the tray it opens, from the diagonal-pill prototype: the vote to skip
 * with its meter, the sub button, the players and the lobby's activity log. The pill says in a
 * line where the vote and the sub stand. Buttons use `aria-disabled` so they stay in the tab
 * order and can say why they are off. A vote cannot be taken back, and each owner gets one
 * substitution. Guests who are not owners can read it all and press nothing.
 *
 * @param props - The lobby, the viewer, their substitution state, the activity and the handlers.
 * @returns The dock, fixed to the bottom of the screen.
 */
export function LeagueDock({
  lobby,
  guestId,
  substitutionUsed,
  leagueComplete,
  pending,
  activity,
  onVote,
  onSub,
}: LeagueDockProps) {
  const [open, setOpen] = useState(false);
  const trayId = useId();
  const isOwner = lobby.owners.some((owner) => owner.guestId === guestId);
  const admin = lobbyAdmin(lobby.owners);
  const players = lobby.owners.length;
  const needed = lobby.skipThreshold;
  const votes = lobby.skipVoters.length;
  const voted = lobby.skipVoters.includes(guestId);
  const skipped = lobby.skippedAfterMatches !== null;
  const run: Run = leagueComplete
    ? "complete"
    : skipped
      ? "skipping"
      : lobby.simPaused
        ? "paused"
        : "running";
  const nameOf = (id: string) =>
    lobby.owners.find((item) => item.guestId === id)?.displayName ?? "A player";
  const mineOpen = lobby.substituting.includes(guestId);
  const other = lobby.substituting.find((id) => id !== guestId);
  const canVote = !voted && run === "running" && !pending;
  const canSub =
    mineOpen ||
    (!substitutionUsed && run === "running" && lobby.round > 0 && !pending);
  const subTitle = substitutionUsed
    ? "Substitution used"
    : mineOpen
      ? "Continue substitution"
      : "Make a sub";

  const summary =
    run === "paused"
      ? mineOpen
        ? "You are subbing"
        : `${nameOf(other ?? "")} is subbing`
      : run === "skipping"
        ? "Skipping the league"
        : run === "complete"
          ? "League complete"
          : `Skip ${votes}/${players} · ${substitutionUsed ? "Sub used" : "Sub ready"}`;
  const skipTitle = voted
    ? "You voted to skip"
    : run === "skipping"
      ? "Skipping the league"
      : run === "complete"
        ? "League complete"
        : "Vote to skip";
  const count =
    run === "skipping" || run === "complete"
      ? `Passed with ${votes} of ${players} votes`
      : `${votes} of ${players} voted · skip needs ${needed}`;
  const skipWhy =
    run === "paused"
      ? "Voting waits until play resumes."
      : voted && run === "running"
        ? `Waiting for ${Math.max(needed - votes, 0)} more.`
        : "";

  return (
    <div {...stylex.props(styles.wrap)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={trayId}
        onClick={() => setOpen((current) => !current)}
        {...stylex.props(
          styles.btn,
          styles.pill,
          run === "paused" && styles.pillPaused,
        )}
      >
        <SkipIcon />
        <span>{summary}</span>
        <span {...stylex.props(styles.chevron, open && styles.chevronOpen)}>
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M6 15l6-6 6 6" />
          </svg>
        </span>
        <span {...stylex.props(visuallyHidden.hidden)}>Lobby actions</span>
      </button>

      {open ? (
        <section
          id={trayId}
          aria-label="Lobby actions"
          {...stylex.props(styles.tray)}
        >
          {isOwner ? (
            <div {...stylex.props(styles.pair)}>
              <div {...stylex.props(styles.cell)}>
                <button
                  type="button"
                  aria-disabled={!canVote}
                  aria-describedby={`${trayId}-skipwhy`}
                  onClick={() => {
                    if (canVote) {
                      onVote();
                    }
                  }}
                  {...stylex.props(
                    styles.btn,
                    styles.ctl,
                    !canVote && styles.btnOff,
                    voted && styles.btnDone,
                  )}
                >
                  <SkipIcon />
                  <span {...stylex.props(styles.tx)}>
                    <span>{skipTitle}</span>
                    <small
                      {...stylex.props(
                        styles.txSmall,
                        !canVote && styles.txSmallOff,
                      )}
                    >
                      {count}
                    </small>
                    <span aria-hidden="true" {...stylex.props(styles.meter)}>
                      {lobby.owners.map((item) => {
                        const accent = teamAccent(item.franchiseId);
                        const on = lobby.skipVoters.includes(item.guestId);
                        return (
                          <span
                            key={item.guestId}
                            {...stylex.props(
                              styles.seg,
                              on && styles.segOn(accent.hex, accent.rgb),
                              on && styles.segFresh,
                            )}
                          />
                        );
                      })}
                    </span>
                  </span>
                </button>
                <p id={`${trayId}-skipwhy`} {...stylex.props(styles.why)}>
                  {skipWhy}
                </p>
              </div>
              <div {...stylex.props(styles.cell)}>
                <button
                  type="button"
                  aria-disabled={!canSub}
                  aria-describedby={`${trayId}-subwhy`}
                  onClick={() => {
                    if (canSub) {
                      onSub();
                    }
                  }}
                  {...stylex.props(
                    styles.btn,
                    styles.ctl,
                    !canSub && styles.btnOff,
                    substitutionUsed && styles.btnDone,
                  )}
                >
                  <SwapIcon />
                  <span {...stylex.props(styles.tx)}>
                    <span>{subTitle}</span>
                    <small
                      {...stylex.props(
                        styles.txSmall,
                        !canSub && styles.txSmallOff,
                      )}
                    >
                      Pauses play for everyone
                    </small>
                  </span>
                </button>
                <p id={`${trayId}-subwhy`} {...stylex.props(styles.why)}>
                  {subWhy({
                    run,
                    round: lobby.round,
                    used: substitutionUsed,
                    mine: mineOpen,
                    otherName: other === undefined ? null : nameOf(other),
                  })}
                </p>
              </div>
            </div>
          ) : null}

          <h2 {...stylex.props(visuallyHidden.hidden)}>Players</h2>
          <ul
            aria-label="Players in this lobby"
            {...stylex.props(styles.plist)}
          >
            {lobby.owners.map((item) => {
              const accent = teamAccent(item.franchiseId);
              const hasVoted = lobby.skipVoters.includes(item.guestId);
              return (
                <li key={item.guestId} {...stylex.props(styles.pl)}>
                  <span
                    aria-hidden="true"
                    {...stylex.props(
                      styles.av(accent.hex),
                      hasVoted && styles.avVoted(accent.hex),
                    )}
                  >
                    {item.displayName.charAt(0).toUpperCase()}
                  </span>
                  <span {...stylex.props(styles.pn)}>
                    {item.displayName}
                    {item.guestId === guestId ? (
                      <span {...stylex.props(styles.tag)}>You</span>
                    ) : null}
                    {admin?.guestId === item.guestId ? (
                      <span {...stylex.props(styles.tag)}>Admin</span>
                    ) : null}
                  </span>
                  <span {...stylex.props(styles.ps)}>
                    {playerStatus(lobby, item.guestId)}
                  </span>
                </li>
              );
            })}
          </ul>

          <h2 {...stylex.props(visuallyHidden.hidden)}>Lobby activity</h2>
          <ol aria-label="Lobby activity" {...stylex.props(styles.log)}>
            {activity.length === 0 ? (
              <li {...stylex.props(styles.empty)}>
                Votes and substitutions from the lobby show up here.
              </li>
            ) : (
              activity.slice(0, 4).map((line, index) => {
                const accent = teamAccent(
                  lobby.owners.find((item) => item.guestId === line.guestId)
                    ?.franchiseId ?? null,
                );
                return (
                  <li
                    key={line.id}
                    {...stylex.props(styles.ev, index === 0 && styles.evNew)}
                  >
                    <span
                      aria-hidden="true"
                      {...stylex.props(styles.av(accent.hex), styles.avLog)}
                    >
                      {line.guestId
                        ? nameOf(line.guestId).charAt(0).toUpperCase()
                        : "·"}
                    </span>
                    <span>
                      <b {...stylex.props(styles.evText)}>{line.text}</b>{" "}
                      <small>{line.detail}</small>
                    </span>
                  </li>
                );
              })
            )}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
