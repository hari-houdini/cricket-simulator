import { enum as zodEnum } from "zod";

import { LOBBY_CODE_LENGTH } from "../../shared/const/lobby.const";
import {
  displayNameSchema,
  lobbyCodeSchema,
} from "../../shared/types/lobby.schema";

/** The two forms of the lobby entry. The order is the order of the rocker. */
export const lobbyEntryModes = ["create", "join"] as const;

/** Accepts one of {@link lobbyEntryModes}. */
export const lobbyEntryModeSchema = zodEnum(lobbyEntryModes);

/** Every field the two forms use. `displayName` appears in both. */
export const lobbyEntryFieldNames = [
  "lobbyName",
  "displayName",
  "code",
] as const;

/** Accepts one of {@link lobbyEntryFieldNames}. */
export const lobbyEntryFieldNameSchema = zodEnum(lobbyEntryFieldNames);

/** Which fields each form shows, in order. The first one takes focus when the form opens. */
export const lobbyEntryFieldsByMode = {
  create: ["lobbyName", "displayName"],
  join: ["code", "displayName"],
} as const;

/** The shortest lobby name the form accepts, so a stray key is not a lobby. */
export const MIN_LOBBY_NAME_LENGTH = 3;

/** The shortest display name the form accepts. */
export const MIN_DISPLAY_NAME_LENGTH = 2;

/** The longest lobby name the API accepts. */
export const MAX_LOBBY_NAME_LENGTH = 40;

/** The longest display name the API accepts. */
export const MAX_DISPLAY_NAME_LENGTH = 24;

/**
 * Cleans a lobby code as it is typed: uppercase, letters and digits only, and
 * no longer than {@link LOBBY_CODE_LENGTH}. Owners read codes aloud and paste
 * them from chats, so spaces, dashes and lowercase are forgiven.
 *
 * @param raw - The text in the code field.
 * @returns The cleaned code.
 */
export function cleanLobbyCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, LOBBY_CODE_LENGTH);
}

/**
 * Checks one field and says what to fix, in words the guest can act on. The
 * messages name the field, because a screen reader reads them on their own.
 *
 * @param name - The field to check.
 * @param raw - Its value as typed. Surrounding spaces are ignored.
 * @returns The message, or an empty string when the value is fine.
 */
export function lobbyEntryFieldError(
  name: (typeof lobbyEntryFieldNames)[number],
  raw: string,
): string {
  const value = raw.trim();
  switch (name) {
    case "lobbyName":
      if (value === "") return "Enter a name for the lobby.";
      if (value.length < MIN_LOBBY_NAME_LENGTH) {
        return `Use at least ${MIN_LOBBY_NAME_LENGTH} characters for the lobby name.`;
      }
      return "";
    case "displayName":
      if (value === "") return "Enter your name.";
      if (value.length < MIN_DISPLAY_NAME_LENGTH) {
        return `Use at least ${MIN_DISPLAY_NAME_LENGTH} characters for your name.`;
      }
      return displayNameSchema.safeParse(value).success
        ? ""
        : `Use at most ${MAX_DISPLAY_NAME_LENGTH} characters for your name.`;
    case "code":
      if (value === "") return "Enter the lobby code.";
      return lobbyCodeSchema.safeParse(value).success
        ? ""
        : `A lobby code is ${LOBBY_CODE_LENGTH} letters or numbers. Check it with the owner who created the lobby.`;
  }
}

/**
 * Checks every field of one form.
 *
 * @param mode - The form being sent.
 * @param values - Its values, keyed by field name. A missing key counts as blank.
 * @returns A message for each field that needs fixing, in the form's order. Empty when the form is valid.
 */
export function lobbyEntryErrors(
  mode: (typeof lobbyEntryModes)[number],
  values: Readonly<
    Partial<Record<(typeof lobbyEntryFieldNames)[number], string>>
  >,
): Partial<Record<(typeof lobbyEntryFieldNames)[number], string>> {
  const errors: Partial<Record<(typeof lobbyEntryFieldNames)[number], string>> =
    {};
  for (const name of lobbyEntryFieldsByMode[mode]) {
    const message = lobbyEntryFieldError(name, values[name] ?? "");
    if (message !== "") errors[name] = message;
  }
  return errors;
}
