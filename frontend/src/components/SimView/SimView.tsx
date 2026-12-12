"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState } from "react";

import { LEAGUE_MATCHES } from "../../shared/const/league.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Awards } from "../../shared/types/awards.types";
import type { Fixture, League } from "../../shared/types/league.types";
import type { Lobby } from "../../shared/types/lobby.types";
import type { Squad } from "../../shared/types/squad.types";
import { describeApiError } from "../../shared/utils/describe-api-error";
import {
  describeActivity,
  lobbyActivity,
} from "../../shared/utils/lobby-activity";
import { useGuestSession } from "../GuestSessionProvider/GuestSessionProvider";
import { LeagueDock } from "../LeagueDock/LeagueDock";
import type { ActivityItem } from "../LeagueDock/LeagueDock.types";
import { LeagueMatchCard } from "../LeagueMatchCard/LeagueMatchCard";
import { LeagueSquads } from "../LeagueSquads/LeagueSquads";
import { notify, useConnectionNotice } from "../Notifier/Notifier";
import { SubstitutionSheet } from "../SubstitutionSheet/SubstitutionSheet";
import { styles } from "./SimView.styles";
import type { SimViewProps } from "./SimView.types";

/**
 * How long each match shows as in play before its result, in milliseconds. A league match
 * finishes in 1 to 2 seconds (`docs/specs/mock-api-mvp.md`).
 */
const MATCH_REVEAL_MS = 1500;

/**
 * How often the league is read while the sim is on screen. Each read is also what moves the
 * server's season clock, so the sim keeps moving while any guest has it open. The reads are a
 * second apart, shorter than the clock's interval, so a due match is played on time.
 */
const LEAGUE_POLL_MS = 1000;

/**
 * How long an owner has to make a substitution once play is paused, in seconds. This is a screen
 * rule, not a server one: when it runs out the screen cancels the substitution, so the pause
 * can never hold the lobby for good, and the owner keeps the substitution.
 */
const SUBSTITUTION_SECONDS = 90;

/**
 * Whether the guest has asked for less motion. A guest who has sees each result at once.
 * Read only inside effects, since the browser is not there during server rendering.
 *
 * @returns True when the browser reports reduced motion.
 */
function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Counts the league fixtures that have a result.
 *
 * @param fixtures - The league's fixtures.
 * @returns How many have been played.
 */
function playedCount(fixtures: readonly Fixture[]): number {
  return fixtures.filter((fixture) => fixture.result !== null).length;
}

/**
 * The newer of two league reads. Reads race each other: a poll sent before an advance can land
 * after it, so a read with fewer matches played never replaces one with more.
 *
 * @param current - The league on screen, or null before the first read.
 * @param next - The league just read.
 * @returns The league with more matches played.
 */
function newerLeague(current: League | null, next: League): League {
  if (
    current !== null &&
    playedCount(next.fixtures) < playedCount(current.fixtures)
  ) {
    return current;
  }
  return next;
}

/**
 * The league screen. Matches run newest first with the one in play on top. A match in play
 * shows only its two teams and its number, and a finished one shows the result, both scores with
 * overs, and the Man of the Match. Below, a pill opens the lobby's controls: the vote to skip, the
 * sub button, the players and the activity log. Every guest sees the same feed, and each match
 * appears once its turn has come, so no one reads a result early. The server keeps the season
 * clock and the pause, and this screen only reads them.
 *
 * @param props - The lobby code, the lobby, the viewing guest, and the lobby update callback.
 * @returns The league, or a loading or error message while it is read.
 */
export function SimView({
  code,
  lobby,
  guestId,
  onLobbyUpdated,
}: SimViewProps) {
  const { api } = useGuestSession();
  const isOwner = lobby.owners.some((owner) => owner.guestId === guestId);
  const [league, setLeague] = useState<League | null>(null);
  const [revealed, setRevealed] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [awards, setAwards] = useState<Awards | null>(null);
  const [squad, setSquad] = useState<Squad | null>(null);
  const [subOpen, setSubOpen] = useState(false);
  const [subOpener, setSubOpener] = useState<HTMLElement | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(SUBSTITUTION_SECONDS);
  const [pending, setPending] = useState(false);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const previousLobby = useRef<Lobby>(lobby);
  const nextActivityId = useRef(1);
  const firstShown = useRef<number | null>(null);

  const leagueLoaded = league !== null;
  const played = league ? playedCount(league.fixtures) : 0;
  const leagueLength = league ? league.fixtures.length : LEAGUE_MATCHES;
  const shown = revealed ?? 0;
  if (firstShown.current === null && revealed !== null) {
    firstShown.current = revealed;
  }
  const substitutionOpen = lobby.substituting.includes(guestId);
  const substitutionCount = lobby.substitutions.length;
  const owners = lobby.owners;
  const nameOf = (id: string) =>
    owners.find((owner) => owner.guestId === id)?.displayName ?? "A player";

  // Once the league is on screen, a failed read stays visible until a read succeeds.
  useConnectionNotice(league !== null ? loadError : null);

  // The lobby keeps no log, so each screen works out what the guests should hear from the two
  // reads it holds, and keeps the lines in the dock's log, newest first.
  useEffect(() => {
    const events = lobbyActivity(previousLobby.current, lobby);
    previousLobby.current = lobby;
    if (events.length === 0) {
      return;
    }
    const nameFor = (id: string) =>
      lobby.owners.find((owner) => owner.guestId === id)?.displayName ??
      "A player";
    const lines = events.map((event) => ({
      ...describeActivity(event, guestId, nameFor),
      id: nextActivityId.current++,
    }));
    setActivity((current) => [...lines.reverse(), ...current]);
  }, [lobby, guestId]);

  // Reads the league on a timer while the sim is on screen. The first read starts the feed at
  // the point already played, so a late guest does not watch the whole season replay. A failed
  // read is skipped; the next tick tries again.
  useEffect(() => {
    let cancelled = false;
    /** Reads the league, and keeps whichever copy has more matches played. */
    function read() {
      api
        .getLeague(code)
        .then((loaded) => {
          if (cancelled) {
            return;
          }
          setLeague((current) => newerLeague(current, loaded));
          setRevealed((current) => current ?? playedCount(loaded.fixtures));
          setLoadError(null);
        })
        .catch((caught: unknown) => {
          if (!cancelled) {
            setLoadError(describeApiError(caught));
          }
        });
    }
    read();
    const id = window.setInterval(read, LEAGUE_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [api, code]);

  // The Man of the Match is settled as each match is played, so the awards are read again each
  // time the count moves on. Nothing is read before the first match.
  useEffect(() => {
    if (played === 0) {
      return;
    }
    let cancelled = false;
    api
      .getAwards(code)
      .then((loaded) => {
        if (!cancelled) {
          setAwards(loaded);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api, code, played]);

  // The owner's own squad says whether the one free substitution has been used, and it is what
  // the substitution sheet lists.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the substitution count is a trigger; the squad is read again after each substitution
  useEffect(() => {
    if (!isOwner) {
      return;
    }
    let cancelled = false;
    api
      .getSquad({ code, guestId })
      .then((loaded) => {
        if (!cancelled) {
          setSquad(loaded);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api, code, guestId, isOwner, substitutionCount]);

  // Reveals the next match once the last one's time is up. A skipped league reveals the rest at
  // once, since the server has already played it.
  useEffect(() => {
    if (!leagueLoaded || revealed === null || revealed >= played) {
      return;
    }
    if (lobby.skippedAfterMatches !== null) {
      setRevealed(played);
      return;
    }
    const delay = prefersReducedMotion() ? 0 : MATCH_REVEAL_MS;
    const timer = window.setTimeout(() => {
      setRevealed((current) => (current ?? 0) + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [leagueLoaded, revealed, played, lobby.skippedAfterMatches]);

  /**
   * Runs an action that returns the lobby, and passes the lobby on. A refusal is
   * raised as a notice, so the season stays where it is.
   *
   * @param action - The API call that returns the lobby.
   * @returns True when the action succeeded.
   */
  async function runLobbyAction(
    action: () => Promise<Lobby>,
  ): Promise<boolean> {
    setPending(true);
    try {
      onLobbyUpdated(await action());
      return true;
    } catch (caught) {
      notify({ tone: "error", message: describeApiError(caught) });
      return false;
    } finally {
      setPending(false);
    }
  }

  /**
   * Opens the owner's substitution. The server pauses the sim for every guest once it opens, so
   * a reopened one (a substitution already under way) only shows the sheet again.
   */
  async function openSubstitution() {
    setSubOpener(document.activeElement as HTMLElement | null);
    if (!substitutionOpen) {
      const begun = await runLobbyAction(() =>
        api.beginSubstitution({ code, guestId }),
      );
      if (!begun) {
        return;
      }
    }
    setSecondsLeft(SUBSTITUTION_SECONDS);
    setSubOpen(true);
  }

  /**
   * Closes the substitution without making it. The server resumes the sim and the swap is still
   * available, so closing does not use it up.
   */
  async function dismissSubstitution() {
    setSubOpen(false);
    if (substitutionOpen) {
      await runLobbyAction(() => api.cancelSubstitution({ code, guestId }));
    }
  }

  /**
   * Locks the swap in, which resumes play and uses up the substitution.
   *
   * @param outPlayerId - The player leaving the XI.
   * @param inPlayerId - The squad player coming in.
   */
  async function confirmSubstitution(outPlayerId: string, inPlayerId: string) {
    setPending(true);
    try {
      setSquad(
        await api.substitute({ code, guestId, outPlayerId, inPlayerId }),
      );
      setSubOpen(false);
      onLobbyUpdated(await api.getLobby(code));
    } catch (caught) {
      notify({ tone: "error", message: describeApiError(caught) });
    } finally {
      setPending(false);
    }
  }

  const dismissRef = useRef(dismissSubstitution);
  dismissRef.current = dismissSubstitution;

  // Counts the owner's time down while the sheet is open. At zero the substitution is cancelled,
  // so the lobby is never held for good.
  useEffect(() => {
    if (!subOpen) {
      return;
    }
    if (secondsLeft <= 0) {
      void dismissRef.current();
      notify({
        tone: "info",
        message:
          "Time ran out. Play resumed and your substitution is still available.",
      });
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [subOpen, secondsLeft]);

  if (loadError && league === null) {
    return (
      <section aria-label="League" {...stylex.props(styles.page)}>
        <p role="alert" {...stylex.props(styles.loading)}>
          {loadError}
        </p>
      </section>
    );
  }
  if (league === null || revealed === null) {
    return (
      <section aria-label="League" {...stylex.props(styles.page)}>
        <p aria-busy="true" {...stylex.props(styles.loading)}>
          Loading the league…
        </p>
      </section>
    );
  }

  // A squad view shows the XI as it stood at the matches the viewer has seen. Once the league is
  // shown in full, it shows the XI as it stands, including any playoff-era substitution.
  const point = shown >= leagueLength ? Number.POSITIVE_INFINITY : shown;
  const substitutionUsed =
    (squad?.substitutionUsed ?? false) ||
    lobby.substitutions.some((record) => record.guestId === guestId);
  const pausedBy = lobby.substituting[0];
  const complete = league.leagueComplete && shown >= leagueLength;
  const skipping = lobby.skippedAfterMatches !== null && !complete;
  const banner: {
    readonly title: string;
    readonly text: string;
    readonly tone: "pause" | "skip" | "done";
  } | null = complete
    ? {
        title: "League complete",
        text: `All ${leagueLength} matches are played. The playoffs come next.`,
        tone: "done",
      }
    : skipping
      ? {
          title: "Skip passed",
          text: "Playing the rest of the league.",
          tone: "skip",
        }
      : lobby.simPaused && pausedBy !== undefined
        ? {
            title: "Play is paused",
            text: `${pausedBy === guestId ? "You are" : `${nameOf(pausedBy)} is`} making a substitution. Play resumes when it is locked.`,
            tone: "pause",
          }
        : null;
  const latest = activity[0];
  // Newest first: the match in play on top, then every match the guest has been shown.
  const liveFixture = shown < leagueLength ? league.fixtures[shown] : undefined;
  const doneFixtures = league.fixtures
    .slice(0, shown)
    .map((fixture, index) => ({ fixture, index }))
    .reverse();
  const momFor = (fixture: Fixture) =>
    (awards?.manOfTheMatch ?? []).find(
      (item) =>
        item.round === fixture.round &&
        item.homeFranchiseId === fixture.homeFranchiseId &&
        item.awayFranchiseId === fixture.awayFranchiseId,
    ) ?? null;

  return (
    <section aria-label="League" {...stylex.props(styles.page)}>
      <header {...stylex.props(styles.bar)}>
        <div>
          <h2 {...stylex.props(styles.heading)}>League</h2>
          <p {...stylex.props(styles.sub)}>
            {shown} of {leagueLength} matches played · {lobby.name} ·{" "}
            {lobby.owners.length} players
          </p>
        </div>
        <LeagueSquads
          code={code}
          lobby={lobby}
          guestId={guestId}
          point={point}
        />
      </header>

      {banner ? (
        <output
          {...stylex.props(
            styles.banner,
            banner.tone !== "pause" && styles.bannerDone,
          )}
        >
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
            {...stylex.props(
              styles.bannerIcon,
              banner.tone !== "pause" && styles.bannerIconDone,
            )}
          >
            {banner.tone === "pause" ? (
              <>
                <path d="M8 5v14" />
                <path d="M16 5v14" />
              </>
            ) : banner.tone === "skip" ? (
              <>
                <path d="M5 5l7 7-7 7" />
                <path d="M13 5l7 7-7 7" />
              </>
            ) : (
              <path d="M5 12l5 5 9-10" />
            )}
          </svg>
          <div>
            <strong {...stylex.props(styles.bannerTitle)}>
              {banner.title}
            </strong>
            <p {...stylex.props(styles.bannerText)}>{banner.text}</p>
          </div>
        </output>
      ) : null}

      <h3 {...stylex.props(visuallyHidden.hidden)}>Matches, newest first</h3>
      <ol aria-label="Matches, newest first" {...stylex.props(styles.feed)}>
        {liveFixture ? (
          <LeagueMatchCard
            key={`live-${shown}`}
            fixture={liveFixture}
            matchNumber={shown + 1}
            leagueLength={leagueLength}
            status="live"
            owners={lobby.owners}
            viewerId={guestId}
            manOfTheMatch={null}
            paused={lobby.simPaused}
            fresh={shown > (firstShown.current ?? 0)}
          />
        ) : null}
        {doneFixtures.map(({ fixture, index }) => (
          <LeagueMatchCard
            key={`done-${index + 1}`}
            fixture={fixture}
            matchNumber={index + 1}
            leagueLength={leagueLength}
            status="done"
            owners={lobby.owners}
            viewerId={guestId}
            manOfTheMatch={momFor(fixture)}
          />
        ))}
      </ol>

      <p aria-live="polite" {...stylex.props(visuallyHidden.hidden)}>
        {latest ? `${latest.text}. ${latest.detail}` : ""}
      </p>

      <LeagueDock
        lobby={lobby}
        guestId={guestId}
        substitutionUsed={substitutionUsed}
        leagueComplete={complete}
        pending={pending}
        activity={activity}
        onVote={() =>
          void runLobbyAction(() =>
            api.setSkipVote({ code, guestId, vote: true }),
          )
        }
        onSub={() => void openSubstitution()}
      />

      {subOpen && squad ? (
        <SubstitutionSheet
          squad={squad}
          round={lobby.round}
          opener={subOpener}
          pending={pending}
          seconds={secondsLeft}
          onConfirm={(out, into) => void confirmSubstitution(out, into)}
          onCancel={() => void dismissSubstitution()}
        />
      ) : null}
    </section>
  );
}
