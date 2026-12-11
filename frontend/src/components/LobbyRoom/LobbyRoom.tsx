"use client";

import * as stylex from "@stylexjs/stylex";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { MAX_OWNERS } from "../../shared/const/lobby.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Lobby } from "../../shared/types/lobby.types";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import {
  claimAction,
  franchiseHolder,
  lobbyAdmin,
} from "../../shared/utils/lobby-room";
import { FranchisePicker } from "./FranchisePicker";
import { LobbyCode } from "./LobbyCode";
import { SEAT_COUNT, styles } from "./LobbyRoom.styles";
import { LockIcon } from "./RoomIcons";
import { RoomOwners } from "./RoomOwners";

/** The props for {@link LobbyRoom}. */
type LobbyRoomProps = {
  /** The lobby, before the auction starts. */
  readonly lobby: Lobby;
  /** The viewer's guest ID. */
  readonly guestId: string;
  /** Whether a request is in flight. */
  readonly pending: boolean;
  /** Locks a franchise for the viewer, or moves them to another free one. */
  readonly onClaim: (franchiseId: string) => void;
  /** Starts the auction. */
  readonly onStart: () => void;
  /** Joins the lobby under a display name. */
  readonly onJoin: (displayName: string) => void;
};

/**
 * The waiting room, before the auction starts: the Command rail beside the
 * franchise picker.
 *
 * - **Rail:** the lobby's name, how many owners have joined, the viewer and the
 *   admin, the code (copy and share), and the owners.
 * - **Stage:** the franchise picker with the lock action and the start
 *   checklist. A guest who has not joined sees the join form instead.
 *
 * Choosing a franchise is only a choice. Locking it calls the API, which gives
 * it to the viewer alone. Because the API has no way to release a franchise, a
 * locked owner can move to another free one but not back to none.
 *
 * Two live regions are always mounted: a polite one for joins and locks, and an
 * assertive one for losing a choice to another owner. Request outcomes are
 * raised as notices by the caller.
 *
 * @param props.lobby - The lobby.
 * @param props.guestId - The viewer's guest ID.
 * @param props.pending - Whether a request is in flight.
 * @param props.onClaim - Locks or moves the viewer's franchise.
 * @param props.onStart - Starts the auction.
 * @param props.onJoin - Joins the lobby.
 * @returns The waiting room.
 */
export function LobbyRoom({
  lobby,
  guestId,
  pending,
  onClaim,
  onStart,
  onJoin,
}: LobbyRoomProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [polite, setPolite] = useState("");
  const [alert, setAlert] = useState("");
  const previous = useRef<Lobby["owners"] | null>(null);
  const chosenRef = useRef<string | null>(null);

  const me = lobby.owners.find((owner) => owner.guestId === guestId);
  const isOwner = me !== undefined;
  const held = me?.franchiseId ?? null;
  const admin = lobbyAdmin(lobby.owners);
  // A choice another owner has since locked is no longer a choice.
  const selected =
    chosen !== null && !franchiseHolder(lobby.owners, chosen) ? chosen : null;
  const action = claimAction({ held, selected });
  const everyOwnerHasFranchise = lobby.owners.every(
    (owner) => owner.franchiseId !== null,
  );
  const lockedCount = lobby.owners.filter(
    (owner) => owner.franchiseId !== null,
  ).length;
  const isFull = lobby.owners.length >= MAX_OWNERS;

  useEffect(() => {
    chosenRef.current = chosen;
  }, [chosen]);

  // Say what changed since the last read: joins, locks, and a lost choice.
  useEffect(() => {
    const before = previous.current;
    previous.current = lobby.owners;
    if (before === null) {
      return;
    }
    const spoken: string[] = [];
    for (const owner of lobby.owners) {
      const old = before.find((entry) => entry.guestId === owner.guestId);
      if (!old) {
        spoken.push(`${owner.displayName} joined.`);
      } else if (
        owner.franchiseId !== null &&
        owner.franchiseId !== old.franchiseId &&
        owner.guestId !== guestId
      ) {
        const name = franchiseName(owner.franchiseId);
        if (owner.franchiseId === chosenRef.current) {
          setAlert(
            `${name} was just locked by ${owner.displayName}. Choose another franchise.`,
          );
          setChosen(null);
        } else {
          spoken.push(`${owner.displayName} locked ${name}.`);
        }
      }
    }
    if (spoken.length > 0) {
      setPolite(spoken.join(" "));
    }
  }, [lobby.owners, guestId]);

  function lock() {
    if (action.kind === "lock" || action.kind === "move") {
      onClaim(action.franchiseId);
      setChosen(null);
    } else if (action.kind === "none") {
      setPolite("Pick a franchise first.");
    }
  }

  let lockLabel = "Pick a franchise";
  if (action.kind === "lock") {
    lockLabel = `Lock ${franchiseAbbreviation(action.franchiseId)}`;
  } else if (action.kind === "move") {
    lockLabel = `Move to ${franchiseAbbreviation(action.franchiseId)}`;
  } else if (action.kind === "locked") {
    lockLabel = `${franchiseAbbreviation(action.franchiseId)} is locked`;
  }
  const canLock = action.kind === "lock" || action.kind === "move";

  let statusText = "You haven’t chosen a franchise yet.";
  if (action.kind === "lock") {
    statusText = `Your pick: ${franchiseName(action.franchiseId)}. Lock it so nobody else can take it.`;
  } else if (action.kind === "move") {
    statusText = `You hold ${franchiseName(held ?? "")}. Move to ${franchiseName(action.franchiseId)}, or keep your lock.`;
  } else if (action.kind === "locked") {
    statusText = `${franchiseName(action.franchiseId)} is locked. Nobody else can pick it.`;
  }

  return (
    <div {...stylex.props(styles.room)}>
      <output {...stylex.props(visuallyHidden.hidden)}>{polite}</output>
      <div role="alert" {...stylex.props(visuallyHidden.hidden)}>
        {alert}
      </div>

      <section
        aria-labelledby="room-title"
        {...stylex.props(styles.panel, styles.rail)}
      >
        <div>
          <h1 id="room-title" {...stylex.props(styles.title)}>
            {lobby.name}
          </h1>
          <p {...stylex.props(styles.count)}>
            <span aria-hidden="true" {...stylex.props(styles.seats)}>
              {Array.from({ length: SEAT_COUNT }, (_, index) => index).map(
                (seat) => (
                  <span
                    key={seat}
                    {...stylex.props(
                      styles.seat,
                      seat < lobby.owners.length && styles.seatFilled,
                      seat < lobby.owners.length && styles.seatDelay(seat),
                    )}
                  />
                ),
              )}
            </span>
            <span {...stylex.props(styles.countText)}>
              {lobby.owners.length} of {MAX_OWNERS} owners joined
            </span>
          </p>
        </div>

        <LobbyCode
          lobbyName={lobby.name}
          code={lobby.code}
          announce={setPolite}
        />

        <dl {...stylex.props(styles.who)}>
          {isOwner ? (
            <div>
              <dt {...stylex.props(styles.whoLabel)}>You</dt>
              <dd {...stylex.props(styles.whoValue)}>
                {me.displayName}
                <span {...stylex.props(styles.role)}>
                  {me.guestId === admin?.guestId ? "Admin" : "Owner"}
                </span>
              </dd>
            </div>
          ) : null}
          <div>
            <dt {...stylex.props(styles.whoLabel)}>Admin</dt>
            <dd {...stylex.props(styles.whoValue)}>
              {admin?.displayName ?? "None yet"}
              {admin !== null && admin.guestId === guestId ? " (you)" : ""}
            </dd>
          </div>
        </dl>

        <RoomOwners owners={lobby.owners} guestId={guestId} />
      </section>

      <div {...stylex.props(styles.stage)}>
        {isOwner ? (
          <>
            <section {...stylex.props(styles.panel, styles.picker)}>
              <FranchisePicker
                owners={lobby.owners}
                guestId={guestId}
                selected={selected}
                onSelect={setChosen}
                pending={pending}
              />
            </section>
            <section
              aria-label="Your franchise"
              {...stylex.props(styles.panel, styles.actions)}
            >
              <p {...stylex.props(styles.status)}>{statusText}</p>
              <button
                type="button"
                aria-disabled={!canLock || pending}
                onClick={() => {
                  if (canLock && !pending) {
                    lock();
                  } else if (!canLock && action.kind === "none") {
                    lock();
                  }
                }}
                {...stylex.props(
                  styles.button,
                  canLock && !pending && styles.primary,
                  action.kind === "locked" && styles.locked,
                  (action.kind === "none" || pending) && styles.unavailable,
                )}
              >
                <LockIcon />
                {lockLabel}
              </button>
              <p {...stylex.props(styles.note)}>
                {lockedCount} of {lobby.owners.length} owners have a franchise.{" "}
                {everyOwnerHasFranchise
                  ? "Once the auction starts, no one can join or change franchise."
                  : "Every owner must lock a franchise before the auction can start."}
              </p>
              <button
                type="button"
                aria-disabled={!everyOwnerHasFranchise || pending}
                onClick={() => {
                  if (everyOwnerHasFranchise && !pending) {
                    onStart();
                  }
                }}
                {...stylex.props(
                  styles.button,
                  everyOwnerHasFranchise && !pending
                    ? styles.primary
                    : styles.unavailable,
                )}
              >
                Start the auction
              </button>
            </section>
          </>
        ) : isFull ? (
          <section {...stylex.props(styles.panel, styles.actions)}>
            <p {...stylex.props(styles.status)}>
              This lobby is full. Every franchise already has an owner.
            </p>
          </section>
        ) : (
          <form
            aria-labelledby="room-join-heading"
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              onJoin(displayName);
            }}
            {...stylex.props(styles.panel, styles.actions, styles.form)}
          >
            <h2 id="room-join-heading" {...stylex.props(styles.title)}>
              Join this lobby
            </h2>
            <label htmlFor="room-join-name" {...stylex.props(styles.label)}>
              Your name
            </label>
            <input
              id="room-join-name"
              type="text"
              autoComplete="nickname"
              maxLength={24}
              placeholder="Ravi"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              {...stylex.props(styles.input)}
            />
            <button
              type="submit"
              disabled={pending}
              {...stylex.props(styles.button, styles.primary)}
            >
              Join lobby
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
