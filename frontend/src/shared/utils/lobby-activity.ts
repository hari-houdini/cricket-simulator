import type { Lobby } from "../types/lobby.types";

/** One thing the lobby did that the other guests should hear about. */
export type ActivityEvent =
  | {
      readonly kind: "vote";
      readonly guestId: string;
      readonly votes: number;
      readonly needed: number;
      /** How many players the lobby has, for "2 of 4 players voted". */
      readonly players: number;
    }
  | { readonly kind: "skip"; readonly matchesPlayed: number }
  | { readonly kind: "sub-open"; readonly guestId: string }
  | { readonly kind: "sub-cancel"; readonly guestId: string }
  | { readonly kind: "sub-made"; readonly guestId: string };

/** An event in words: a headline and a line of detail. */
export type ActivityLine = {
  readonly text: string;
  readonly detail: string;
  /** The guest the event is about, or null for the lobby as a whole. */
  readonly guestId: string | null;
};

/**
 * What changed between two reads of the lobby that the guests should be told: a new vote to skip,
 * a skip that passed, a substitution opened, cancelled or made. The lobby carries no event log,
 * so each guest's screen works the events out from the two reads it holds.
 *
 * @param previous - The lobby as it was.
 * @param next - The lobby as it is now.
 * @returns The new events, in the order a guest would read them.
 */
export function lobbyActivity(previous: Lobby, next: Lobby): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  for (const guestId of next.skipVoters) {
    if (!previous.skipVoters.includes(guestId)) {
      events.push({
        kind: "vote",
        guestId,
        votes: next.skipVoters.length,
        needed: next.skipThreshold,
        players: next.owners.length,
      });
    }
  }
  for (const guestId of next.substituting) {
    if (!previous.substituting.includes(guestId)) {
      events.push({ kind: "sub-open", guestId });
    }
  }
  const made = next.substitutions.slice(previous.substitutions.length);
  for (const guestId of previous.substituting) {
    const finished = made.some((record) => record.guestId === guestId);
    if (!next.substituting.includes(guestId) && !finished) {
      events.push({ kind: "sub-cancel", guestId });
    }
  }
  for (const record of made) {
    events.push({ kind: "sub-made", guestId: record.guestId });
  }
  if (
    previous.skippedAfterMatches === null &&
    next.skippedAfterMatches !== null
  ) {
    events.push({ kind: "skip", matchesPlayed: next.skippedAfterMatches });
  }
  return events;
}

/**
 * An event in words, from the viewing guest's side. The wording is the prototype's.
 *
 * @param event - The event.
 * @param viewerId - The guest reading it, who is called "You".
 * @param nameOf - Looks up an owner's name from their guest ID.
 * @returns The headline, the detail line and the guest it is about.
 */
export function describeActivity(
  event: ActivityEvent,
  viewerId: string,
  nameOf: (guestId: string) => string,
): ActivityLine {
  switch (event.kind) {
    case "vote": {
      const mine = event.guestId === viewerId;
      const left = event.needed - event.votes;
      return {
        guestId: event.guestId,
        text: `${mine ? "You" : nameOf(event.guestId)} voted to skip the league`,
        detail: `${event.votes} of ${event.players} players voted${left > 0 ? `, ${left} more needed.` : "."}`,
      };
    }
    case "skip":
      return {
        guestId: null,
        text: "Skip passed",
        detail: "The rest of the league is being played.",
      };
    case "sub-open":
      return event.guestId === viewerId
        ? {
            guestId: event.guestId,
            text: "You paused play to make a substitution",
            detail: "Everyone in the lobby can see this.",
          }
        : {
            guestId: event.guestId,
            text: `${nameOf(event.guestId)} is making a substitution`,
            detail: "Play is paused until they lock their XI.",
          };
    case "sub-cancel":
      return event.guestId === viewerId
        ? {
            guestId: event.guestId,
            text: "You cancelled your substitution",
            detail: "Play resumed. Your substitution is still available.",
          }
        : {
            guestId: event.guestId,
            text: `${nameOf(event.guestId)} cancelled their substitution`,
            detail: "Play resumed. Their substitution is still available.",
          };
    case "sub-made":
      return event.guestId === viewerId
        ? {
            guestId: event.guestId,
            text: "You locked a new XI",
            detail: "Play resumes. You can’t substitute again.",
          }
        : {
            guestId: event.guestId,
            text: `${nameOf(event.guestId)} locked a new XI`,
            detail: "Play resumes. They can’t substitute again.",
          };
  }
}
