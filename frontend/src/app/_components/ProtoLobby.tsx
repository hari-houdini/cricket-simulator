"use client";

import * as stylex from "@stylexjs/stylex";
import { useCallback, useEffect, useState } from "react";
import { ZodError } from "zod";
import { AwardsPanel } from "../../components/AwardsPanel/AwardsPanel";
import {
  BailsOffArt,
  ErrorScreen,
} from "../../components/ErrorScreen/ErrorScreen";
import { useGuestSession } from "../../components/GuestSessionProvider/GuestSessionProvider";
import { LobbyRoom } from "../../components/LobbyRoom/LobbyRoom";
import { notify } from "../../components/Notifier/Notifier";
import { PlayoffsPanel } from "../../components/PlayoffsPanel/PlayoffsPanel";
import { SeasonNav } from "../../components/SeasonNav/SeasonNav";
import { SimView } from "../../components/SimView/SimView";
import { SquadRulesButton } from "../../components/SquadRules/SquadRulesButton";
import { LOBBY_PHASE_LABELS, MAX_OWNERS } from "../../shared/const/lobby.const";
import type { Lobby } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";
import { describeApiError } from "../../shared/utils/describe-api-error";
import { franchiseName } from "../../shared/utils/franchise-label";
import { LobbyNotFoundError } from "../../shared/utils/game-api.errors";
import { ProtoAuctionPanel } from "./ProtoAuctionPanel";
import { styles } from "./ProtoLobby.styles";
import { ProtoSquadPanel } from "./ProtoSquadPanel";

/** How often the lobby is re-read while the auction and the season run. Matches the production lobby. */
const LOBBY_POLL_MS = 1000;

/**
 * What the lobby screen is showing: loading, a lobby, no lobby at this code, or a
 * failure the guest can read.
 */
type ScreenState =
  | { readonly status: "loading" }
  | { readonly status: "ready"; readonly lobby: Lobby }
  | { readonly status: "missing" }
  | { readonly status: "failed"; readonly message: string };

/** The props for {@link ProtoLobby}. */
type ProtoLobbyProps = {
  /** The lobby code from the URL. */
  readonly code: string;
};

/**
 * The lobby. It runs the same loading, polling and actions as the
 * production lobby screen, and lays out the journey on the broadcast theme:
 *
 * - a scorebug with the phase, the code and the share link;
 * - the owners as a roster;
 * - the franchise pick as a responsive grid, then the start checklist;
 * - the auction, the starting XI, the season, the playoffs and the awards in
 *   journey order. The auction is laid out here; the later stages use the
 *   production components, which take the theme but not the new layout yet.
 *
 * @param props.code - The lobby code from the URL.
 * @returns The lobby, or a loading, missing or failed state.
 */
export function ProtoLobby({ code }: ProtoLobbyProps) {
  const { api, guestId } = useGuestSession();
  const [state, setState] = useState<ScreenState>({ status: "loading" });
  const [pending, setPending] = useState(false);
  const [squadSaved, setSquadSaved] = useState(false);
  // The awards wait until the viewer has watched the Final to its end, as in the production lobby.
  const [finalShown, setFinalShown] = useState(false);
  // The rules button is reachable on every lobby screen. It shows the viewer's own squad against the rules.
  const [rulesOpener, setRulesOpener] = useState<HTMLElement | null>(null);
  const [mySquad, setMySquad] = useState<readonly Player[]>([]);
  const closeRules = useCallback(() => setRulesOpener(null), []);
  const auctionStartedNow =
    state.status === "ready" && state.lobby.auctionStatus !== "waiting";

  // After a reload the auction panel may not be mounted, so read the viewer's squad once.
  useEffect(() => {
    if (!auctionStartedNow || !guestId) {
      return;
    }
    let cancelled = false;
    api
      .getAuction(code)
      .then((auction) => {
        const mine = auction.purses.find((purse) => purse.guestId === guestId);
        if (!cancelled && mine) {
          setMySquad(mine.squad);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api, code, guestId, auctionStartedNow]);

  useEffect(() => {
    if (!guestId) {
      return;
    }
    let cancelled = false;
    api
      .getLobby(code)
      .then((lobby) => {
        if (!cancelled) {
          setState({ status: "ready", lobby });
        }
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        if (
          caught instanceof LobbyNotFoundError ||
          caught instanceof ZodError
        ) {
          setState({ status: "missing" });
        } else {
          setState({ status: "failed", message: describeApiError(caught) });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [api, code, guestId]);

  const live =
    state.status === "ready" &&
    (state.lobby.auctionStatus === "waiting" ||
      state.lobby.auctionStatus === "running" ||
      state.lobby.phase === "league" ||
      state.lobby.phase === "playoffs");

  // Re-read the lobby while it waits, and while the auction and the season run, so every guest sees the change.
  useEffect(() => {
    if (!live) {
      return;
    }
    let cancelled = false;
    const id = window.setInterval(() => {
      api
        .getLobby(code)
        .then((lobby) => {
          if (!cancelled) {
            setState({ status: "ready", lobby });
          }
        })
        .catch(() => undefined);
    }, LOBBY_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [api, code, live]);

  /**
   * Runs an action that returns the lobby. The result replaces the lobby on
   * screen; a refusal raises a notice and leaves the lobby where it is.
   *
   * @param action - The API call to run.
   * @param notices - The headlines for a success and a failure, if the action has them.
   */
  const run = useCallback(
    async (
      action: () => Promise<Lobby>,
      notices?: { readonly done?: string; readonly failed: string },
    ) => {
      setPending(true);
      try {
        const lobby = await action();
        setState({ status: "ready", lobby });
        if (notices?.done) {
          notify({ tone: "success", message: notices.done });
        }
      } catch (caught) {
        notify({
          tone: "error",
          ...(notices ? { title: notices.failed } : {}),
          message: describeApiError(caught),
        });
      } finally {
        setPending(false);
      }
    },
    [],
  );

  if (state.status === "missing") {
    return (
      <ErrorScreen
        art={<BailsOffArt />}
        label="Not found"
        title="No lobby has this code"
        message="Check the code with the owner who shared it, or start a lobby of your own."
        code={code}
      />
    );
  }

  if (state.status === "failed") {
    return (
      <section
        aria-labelledby="failed-heading"
        {...stylex.props(styles.section)}
      >
        <h2 id="failed-heading" {...stylex.props(styles.sectionTitle)}>
          Lobby unavailable
        </h2>
        <p {...stylex.props(styles.note)}>{state.message}</p>
      </section>
    );
  }

  if (state.status === "loading" || !guestId) {
    return (
      <p aria-busy="true" {...stylex.props(styles.loading)}>
        Loading the lobby…
      </p>
    );
  }

  const { lobby } = state;
  const isOwner = lobby.owners.some((owner) => owner.guestId === guestId);
  const auctionStarted = lobby.auctionStatus !== "waiting";
  const auctionRunning = lobby.auctionStatus === "running";
  const seasonOpen =
    lobby.auctionStatus === "complete" && lobby.phase !== "complete";
  const pickingXi = seasonOpen && isOwner && lobby.round === 0 && !squadSaved;
  const shareUrl = `${window.location.origin}/lobby/${lobby.code}`;

  const rulesButton = (
    <>
      <div aria-hidden="true" {...stylex.props(styles.fabSpace)} />
      <SquadRulesButton
        squad={mySquad}
        opener={rulesOpener}
        onOpen={setRulesOpener}
        onClose={closeRules}
      />
    </>
  );

  if (!auctionStarted) {
    return (
      <>
        <LobbyRoom
          lobby={lobby}
          guestId={guestId}
          pending={pending}
          onClaim={(franchiseId) =>
            void run(
              () =>
                api.claimFranchise({ code: lobby.code, guestId, franchiseId }),
              {
                done: `${franchiseName(franchiseId)} is locked`,
                failed: "Couldn’t lock that franchise",
              },
            )
          }
          onStart={() =>
            void run(() => api.startAuction({ code: lobby.code, guestId }), {
              failed: "Couldn’t start the auction",
            })
          }
          onJoin={(displayName) =>
            void run(
              () => api.joinLobby({ code: lobby.code, guestId, displayName }),
              {
                done: `You joined ${lobby.name}`,
                failed: "Couldn’t join the lobby",
              },
            )
          }
        />
        {rulesButton}
      </>
    );
  }

  return (
    <div {...stylex.props(styles.stack)}>
      {rulesButton}
      {auctionRunning ? null : (
        <header {...stylex.props(styles.section)}>
          <h1 {...stylex.props(styles.sectionTitle)}>{lobby.name}</h1>
          <dl {...stylex.props(styles.scorebug)}>
            <div {...stylex.props(styles.scoreItem)}>
              <dt {...stylex.props(styles.scoreLabel)}>Phase</dt>
              <dd {...stylex.props(styles.scoreValue)}>
                {LOBBY_PHASE_LABELS[lobby.phase]}
              </dd>
            </div>
            <div {...stylex.props(styles.scoreItem)}>
              <dt {...stylex.props(styles.scoreLabel)}>Code</dt>
              <dd {...stylex.props(styles.scoreValue)}>{lobby.code}</dd>
            </div>
            <div {...stylex.props(styles.scoreItem)}>
              <dt {...stylex.props(styles.scoreLabel)}>Owners</dt>
              <dd {...stylex.props(styles.scoreValue)}>
                {lobby.owners.length} of {MAX_OWNERS}
              </dd>
            </div>
            <div {...stylex.props(styles.scoreItem)}>
              <dt {...stylex.props(styles.scoreLabel)}>Share</dt>
              <dd>
                <a href={shareUrl} {...stylex.props(styles.shareLink)}>
                  Lobby link
                </a>
              </dd>
            </div>
          </dl>
        </header>
      )}

      <ProtoAuctionPanel
        lobby={lobby}
        showHeading={auctionRunning}
        onSquad={setMySquad}
        onOpenRules={setRulesOpener}
      />

      {pickingXi ? (
        <section
          aria-labelledby="xi-section-heading"
          {...stylex.props(styles.section)}
        >
          <h2 id="xi-section-heading" {...stylex.props(styles.sectionTitle)}>
            Pick your starting XI
          </h2>
          <ProtoSquadPanel
            code={lobby.code}
            onSaved={() => {
              setSquadSaved(true);
              notify({
                tone: "success",
                message: "Squad saved. The season is starting.",
              });
            }}
          />
        </section>
      ) : null}

      {seasonOpen && !pickingXi ? (
        <SimView
          code={lobby.code}
          lobby={lobby}
          guestId={guestId}
          onLobbyUpdated={(next) => setState({ status: "ready", lobby: next })}
        />
      ) : null}

      {lobby.auctionStatus === "complete" &&
      (lobby.phase === "playoffs" || lobby.phase === "complete") ? (
        <PlayoffsPanel
          code={lobby.code}
          round={lobby.round}
          onFinished={() => setFinalShown(true)}
        />
      ) : null}

      {lobby.phase === "complete" && finalShown ? (
        <>
          <SeasonNav
            code={lobby.code}
            lobby={lobby}
            point={Number.POSITIVE_INFINITY}
          />
          <AwardsPanel key={`awards-${lobby.round}`} code={lobby.code} />
        </>
      ) : null}
    </div>
  );
}
