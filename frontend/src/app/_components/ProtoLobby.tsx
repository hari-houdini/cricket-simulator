"use client";

import * as stylex from "@stylexjs/stylex";
import { useCallback, useEffect, useState } from "react";
import { ZodError } from "zod";
import { AuctionEnded } from "../../components/AuctionEnded/AuctionEnded";
import { AwardsPanel } from "../../components/AwardsPanel/AwardsPanel";
import {
  BailsOffArt,
  ErrorScreen,
} from "../../components/ErrorScreen/ErrorScreen";
import { useGuestSession } from "../../components/GuestSessionProvider/GuestSessionProvider";
import { LeagueEnded } from "../../components/LeagueEnded/LeagueEnded";
import { LobbyRoom } from "../../components/LobbyRoom/LobbyRoom";
import { notify } from "../../components/Notifier/Notifier";
import { PlayoffsPanel } from "../../components/PlayoffsPanel/PlayoffsPanel";
import { SeasonNav } from "../../components/SeasonNav/SeasonNav";
import { SimView } from "../../components/SimView/SimView";
import { SquadRulesButton } from "../../components/SquadRules/SquadRulesButton";
import { XisLocked } from "../../components/XisLocked/XisLocked";
import { STARTING_PURSE_LAKHS } from "../../shared/const/auction.const";
import type { Standing } from "../../shared/types/league.types";
import type { Lobby } from "../../shared/types/lobby.types";
import type { Player } from "../../shared/types/player.types";
import { describeApiError } from "../../shared/utils/describe-api-error";
import { franchiseName } from "../../shared/utils/franchise-label";
import { LobbyNotFoundError } from "../../shared/utils/game-api.errors";
import { lobbyAdmin } from "../../shared/utils/lobby-room";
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
  // The awards wait until the viewer has watched the Final to its end, as in the production lobby.
  const [finalShown, setFinalShown] = useState(false);
  // The rules button is reachable on every lobby screen. It shows the viewer's own squad against the rules.
  const [rulesOpener, setRulesOpener] = useState<HTMLElement | null>(null);
  const [mySquad, setMySquad] = useState<readonly Player[]>([]);
  const [myPurse, setMyPurse] = useState<number | null>(null);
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
          setMyPurse(mine.purseLakhs);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api, code, guestId, auctionStartedNow]);

  const endedDue =
    state.status === "ready" && state.lobby.phase === "auction-ended";
  // When the auction has just ended, read the final squad and purse for the auction-ended screen.
  useEffect(() => {
    if (!endedDue || !guestId) {
      return;
    }
    let cancelled = false;
    api
      .getAuction(code)
      .then((auction) => {
        const mine = auction.purses.find((purse) => purse.guestId === guestId);
        if (!cancelled && mine) {
          setMySquad(mine.squad);
          setMyPurse(mine.purseLakhs);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api, code, guestId, endedDue]);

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

  // The final table, read once the league ends. It does not change after that, so it is read once.
  const leagueEnded =
    state.status === "ready" && state.lobby.phase === "league-ended";
  const [finalStandings, setFinalStandings] = useState<
    readonly Standing[] | null
  >(null);
  useEffect(() => {
    if (!leagueEnded) {
      return;
    }
    let cancelled = false;
    api
      .getLeague(code)
      .then((league) => {
        if (!cancelled) {
          setFinalStandings(league.standings);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api, code, leagueEnded]);

  const live =
    state.status === "ready" &&
    (state.lobby.auctionStatus === "waiting" ||
      state.lobby.auctionStatus === "running" ||
      state.lobby.phase === "auction-ended" ||
      state.lobby.phase === "xi-selection" ||
      state.lobby.phase === "xis-locked" ||
      state.lobby.phase === "league" ||
      state.lobby.phase === "league-ended" ||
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
  const selectingXis = lobby.phase === "xi-selection";
  const pickingXi = selectingXis && isOwner;
  const seasonRunning = lobby.phase === "league" || lobby.phase === "playoffs";
  // Only the first owner, the lobby admin, moves the lobby past a waiting screen.
  const admin = lobbyAdmin(lobby.owners);
  const isAdmin = admin !== null && admin.guestId === guestId;
  const adminName = admin?.displayName ?? "the admin";
  const proceed = (failed: string) =>
    void run(() => api.proceed({ code: lobby.code, guestId }), { failed });
  const waitingOn = lobby.owners.length - lobby.xiLocked.length;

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

  if (lobby.phase === "auction-ended") {
    return (
      <AuctionEnded
        lobbyName={lobby.name}
        code={lobby.code}
        squadSize={mySquad.length}
        spentLakhs={STARTING_PURSE_LAKHS - (myPurse ?? STARTING_PURSE_LAKHS)}
        purseLakhs={myPurse ?? STARTING_PURSE_LAKHS}
        owners={lobby.owners.length}
        isAdmin={isAdmin}
        adminName={adminName}
        pending={pending}
        onProceed={() => proceed("Couldn’t open XI selection")}
      />
    );
  }

  if (lobby.phase === "xis-locked") {
    return (
      <XisLocked
        lobbyName={lobby.name}
        code={lobby.code}
        locked={lobby.xiLocked.length}
        owners={lobby.owners.length}
        isAdmin={isAdmin}
        adminName={adminName}
        pending={pending}
        onProceed={() => proceed("Couldn’t start the season")}
      />
    );
  }

  if (lobby.phase === "league-ended") {
    return (
      <LeagueEnded
        lobbyName={lobby.name}
        code={lobby.code}
        standings={finalStandings}
        owners={lobby.owners}
        viewerId={guestId}
        isAdmin={isAdmin}
        adminName={adminName}
        pending={pending}
        onProceed={() => proceed("Couldn’t start the playoffs")}
      />
    );
  }

  return (
    <div {...stylex.props(styles.stack)}>
      {rulesButton}
      {auctionRunning ? null : (
        <header {...stylex.props(styles.section)}>
          <h1 {...stylex.props(styles.sectionTitle)}>{lobby.name}</h1>
        </header>
      )}

      {lobby.phase === "auction" ? (
        <ProtoAuctionPanel
          lobby={lobby}
          showHeading={auctionRunning}
          onSquad={setMySquad}
          onOpenRules={setRulesOpener}
        />
      ) : null}

      {pickingXi ? (
        <section
          aria-labelledby="xi-section-heading"
          {...stylex.props(styles.section, styles.sectionXi)}
        >
          <h2 id="xi-section-heading" {...stylex.props(styles.sectionTitle)}>
            Pick your starting XI
          </h2>
          <ProtoSquadPanel
            code={lobby.code}
            deadlineMs={lobby.xiDeadlineMs}
            waitingOn={waitingOn}
            franchiseId={
              lobby.owners.find((owner) => owner.guestId === guestId)
                ?.franchiseId ?? null
            }
            onSaved={() => {
              notify({
                tone: "success",
                message:
                  "XI locked. The admin starts the season once everyone has locked.",
              });
            }}
          />
        </section>
      ) : null}

      {selectingXis && !isOwner ? (
        <output {...stylex.props(styles.sectionTitle)}>
          The owners are picking their starting XIs. The admin starts the season
          once everyone has locked.
        </output>
      ) : null}

      {seasonRunning ? (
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
