import { array, boolean, number, object, string, enum as zodEnum } from "zod";

import {
  LAST_ROUND,
  LOBBY_CODE_LENGTH,
  MAX_OWNERS,
} from "../const/lobby.const";
import { playerIdSchema } from "./player.schema";
import { seedVersionSchema } from "./seed.schema";

/**
 * The phases a lobby moves through, in order: the live auction, the auction-ended screen (the
 * admin opens XI selection), XI selection (every owner picks and locks a starting XI), the
 * XIs-locked screen (the admin starts the season), the league, the league-ended screen (the admin starts the playoffs), the playoffs, then complete. Matches `phase` in `docs/game-design.md` section 10.
 */
export const lobbyPhaseSchema = zodEnum([
  "auction",
  "auction-ended",
  "xi-selection",
  "xis-locked",
  "league",
  "league-ended",
  "playoffs",
  "complete",
]);

/**
 * Shareable lobby code: letters or digits, such as `"ABC123"`. Input is
 * normalised to uppercase before it is checked against this schema.
 */
export const lobbyCodeSchema = string().regex(
  new RegExp(`^[A-Z0-9]{${LOBBY_CODE_LENGTH}}$`),
);

/**
 * Identifies a guest across refreshes. The browser keeps it in `localStorage`,
 * so a refresh keeps the same franchise (`docs/game-design.md` section 2).
 */
export const guestIdSchema = string().min(1).max(64);

/**
 * The name an owner shows in the lobby. Trimmed, and capped at 24 characters so
 * it fits the owner list on a phone.
 */
export const displayNameSchema = string().trim().min(1).max(24);

/**
 * The id of an IPL franchise, such as `"csk"`. It is checked against the
 * franchise seed when a franchise is claimed, not here, so the schema does not
 * depend on the constants.
 */
export const franchiseIdSchema = string().regex(/^[a-z]+$/);

/**
 * A guest who owns a franchise in a lobby. `franchiseId` is null until the
 * owner claims one, since owners join first and pick a franchise second.
 */
export const ownerSchema = object({
  guestId: guestIdSchema,
  displayName: displayNameSchema,
  franchiseId: franchiseIdSchema.nullable(),
});

/**
 * A substitution the season has made: the owner, the player who came off, the player who came
 * on, and how many matches had been played when it was confirmed. The count places it in the
 * stack, and lets the squads view rebuild the XI at any earlier point.
 */
export const substitutionRecordSchema = object({
  guestId: guestIdSchema,
  outPlayerId: playerIdSchema,
  inPlayerId: playerIdSchema,
  matchesPlayed: number().int().min(0),
});

/**
 * A lobby, as the frontend sees it. Owners are capped at {@link MAX_OWNERS}, one
 * per IPL franchise. Round runs from 0 (before the first match) to
 * {@link LAST_ROUND}.
 */
export const lobbySchema = object({
  id: string().min(1),
  code: lobbyCodeSchema,
  name: string().trim().min(1).max(40),
  phase: lobbyPhaseSchema,
  /**
   * Where the auction is. `waiting` lets owners claim franchises and join;
   * `running` and `complete` close both. The auction state itself is read
   * through `getAuction`.
   */
  auctionStatus: zodEnum(["waiting", "running", "complete"]),
  round: number().int().min(0).max(LAST_ROUND),
  owners: array(ownerSchema).max(MAX_OWNERS),
  /**
   * When XI selection ends, in milliseconds since the epoch. Null until the auction has finished.
   * At that moment the game fills and locks any XI an owner has not locked.
   */
  xiDeadlineMs: number().int().nullable(),
  /** The owners who have locked their XI, in guest-ID order. Empty before XI selection. */
  xiLocked: array(guestIdSchema),
  /**
   * The seed data set the lobby was created with. A season replays against this
   * version, so the lobby never silently picks up later player data.
   */
  seedVersion: seedVersionSchema,
  /**
   * Whether a substitution is open. The sim waits while it is, for every guest.
   */
  simPaused: boolean(),
  /** The guests whose substitution is open, in guest-ID order. */
  substituting: array(guestIdSchema),
  /** The connected owners voting to skip the rest of the league. */
  skipVoters: array(guestIdSchema),
  /** How many connected owners must vote to skip: strictly more than half of the owners. */
  skipThreshold: number().int().min(1),
  /** Every substitution made, in order. */
  substitutions: array(substitutionRecordSchema),
  /**
   * How many matches had been played when the league was skipped, or null if it was not.
   */
  skippedAfterMatches: number().int().min(0).nullable(),
});

/** Input for creating a lobby. The creator becomes its first owner. */
export const createLobbyInputSchema = object({
  name: string().trim().min(1).max(40),
  guestId: guestIdSchema,
  displayName: displayNameSchema,
});

/** Input for moving the lobby past a waiting screen. Only the lobby admin, its first owner, may. */
export const proceedLobbyInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
});

/** Input for joining a lobby by its code. */
export const joinLobbyInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
  displayName: displayNameSchema,
});

/** Input for an owner claiming a franchise in a lobby. */
export const claimFranchiseInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
  franchiseId: franchiseIdSchema,
});
