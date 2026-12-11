import type { z } from "zod";

import type {
  lobbyEntryFieldNameSchema,
  lobbyEntryModeSchema,
} from "./LobbyEntry.schema";

/** Which form the lobby entry shows: create a lobby, or join one by code. */
export type LobbyEntryMode = z.infer<typeof lobbyEntryModeSchema>;

/** A field in either form. */
export type LobbyEntryFieldName = z.infer<typeof lobbyEntryFieldNameSchema>;

/** The values of one form, keyed by field name. */
export type LobbyEntryValues = Partial<Record<LobbyEntryFieldName, string>>;

/** A message for each field that needs fixing. */
export type LobbyEntryErrors = Partial<Record<LobbyEntryFieldName, string>>;
