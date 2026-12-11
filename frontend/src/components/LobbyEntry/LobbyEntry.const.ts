import { LOBBY_CODE_LENGTH } from "../../shared/const/lobby.const";
import {
  MAX_DISPLAY_NAME_LENGTH,
  MAX_LOBBY_NAME_LENGTH,
} from "./LobbyEntry.schema";
import type { LobbyEntryFieldName, LobbyEntryMode } from "./LobbyEntry.types";

/** How a field is labelled, hinted and typed. */
type FieldCopy = {
  readonly label: string;
  readonly placeholder: string;
  readonly maxLength: number;
  readonly autoComplete: string;
  /** A line under the field, read with it by screen readers. */
  readonly hint?: string;
};

/** The copy for each field, keyed by field name. `displayName` reads the same in both forms. */
export const FIELD_COPY = {
  lobbyName: {
    label: "Lobby name",
    placeholder: "Sunday League",
    maxLength: MAX_LOBBY_NAME_LENGTH,
    autoComplete: "off",
    hint: "The other owners see this name.",
  },
  displayName: {
    label: "Your name",
    placeholder: "Asha",
    maxLength: MAX_DISPLAY_NAME_LENGTH,
    autoComplete: "nickname",
  },
  code: {
    label: "Lobby code",
    placeholder: "ABC123",
    maxLength: LOBBY_CODE_LENGTH,
    autoComplete: "off",
    hint: `${LOBBY_CODE_LENGTH} letters or numbers, from the owner who created the lobby.`,
  },
} as const satisfies Record<LobbyEntryFieldName, FieldCopy>;

/** The copy for one form. */
type FormCopy = {
  /** The rocker half that opens the form. */
  readonly tab: string;
  readonly title: string;
  readonly submit: string;
  /** The submit label while the request is out. */
  readonly pending: string;
  /** The pitch report's title when the request fails. */
  readonly failed: string;
  /** The line under the submit that offers the other form. */
  readonly prompt: string;
  readonly switchLabel: string;
  /** The caption under the card, naming the field the ground shows. */
  readonly caption: string;
};

/** The copy for each form. */
export const FORM_COPY = {
  create: {
    tab: "Create lobby",
    title: "Create a lobby",
    submit: "Create lobby",
    pending: "Creating lobby…",
    failed: "Couldn’t create the lobby",
    prompt: "Have a code?",
    switchLabel: "Join a lobby",
    caption: "Attacking field: three slips and a gully",
  },
  join: {
    tab: "Join lobby",
    title: "Join a lobby",
    submit: "Join lobby",
    pending: "Joining lobby…",
    failed: "Couldn’t join the lobby",
    prompt: "Starting fresh?",
    switchLabel: "Create a lobby",
    caption: "Spread field: everyone on the rope",
  },
} as const satisfies Record<LobbyEntryMode, FormCopy>;

/** How long the leaving form takes to fade before it is hidden, in ms. Matches `crossbeam.durationPanelOut`. */
export const LEAVE_MS = 320;

/** How long the lights flare before the lobby opens, in ms. */
export const OPEN_DELAY_MS = 900;

/** The short error on the code field when no lobby uses the code. The pitch report carries the full advice. */
export const UNKNOWN_CODE_ERROR = "No lobby uses this code.";
