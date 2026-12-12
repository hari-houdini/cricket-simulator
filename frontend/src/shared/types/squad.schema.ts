import { array, boolean, object } from "zod";

import { SQUAD_SIZE } from "../const/auction.const";
import { XI_SIZE } from "../const/squad.const";
import { guestIdSchema, lobbyCodeSchema } from "./lobby.schema";
import { playerIdSchema, playerSchema } from "./player.schema";

/**
 * A saved starting XI: eleven players, one of them captain and one vice-captain.
 * The shape is checked here. Whether the XI is a legal one (wicket-keeper,
 * bowling options, distinct captains) is checked by `startingXiBlock`, so the
 * UI can say which rule failed.
 */
export const startingXiSchema = object({
  playerIds: array(playerIdSchema).length(XI_SIZE),
  captainId: playerIdSchema,
  viceCaptainId: playerIdSchema,
  /**
   * The 12th player named with the XI, from the squad players outside it. How the
   * impact player enters a match is undecided (`docs/game-design.md` Open Item 10),
   * so this is stored and shown, and the simulator ignores it.
   */
  impactPlayerId: playerIdSchema.nullish(),
});

/**
 * One owner's squad as the UI sees it. It holds exactly {@link SQUAD_SIZE}
 * players, since the squad is only read once the auction has finished.
 * `startingXi` is null until the owner saves an XI. `locked` is true from the
 * first match, and `substitutionUsed` records whether the one free swap has
 * been spent.
 */
export const squadSchema = object({
  guestId: guestIdSchema,
  players: array(playerSchema).length(SQUAD_SIZE),
  startingXi: startingXiSchema.nullable(),
  locked: boolean(),
  substitutionUsed: boolean(),
});

/** Input for reading one owner's squad. */
export const getSquadInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
});

/**
 * Input for saving a starting XI. The ids are not length-checked here, so an
 * XI of the wrong size gets a specific reason from the rules, not a schema error.
 */
export const setStartingXiInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
  playerIds: array(playerIdSchema),
  captainId: playerIdSchema,
  viceCaptainId: playerIdSchema,
  impactPlayerId: playerIdSchema.nullish(),
});

/** Input for the one free substitution: `outPlayerId` leaves the XI for `inPlayerId`. */
export const substituteInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
  outPlayerId: playerIdSchema,
  inPlayerId: playerIdSchema,
});

/**
 * Input for opening the owner's free substitution. Opening it pauses the sim for every guest
 * until the swap is confirmed or the opening is cancelled.
 */
export const beginSubstitutionInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
});

/** Input for cancelling an open substitution, which resumes the sim without using it up. */
export const cancelSubstitutionInputSchema = object({
  code: lobbyCodeSchema,
  guestId: guestIdSchema,
});
