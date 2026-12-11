import { describe, expect, it } from "vitest";

import {
  cleanLobbyCode,
  lobbyEntryErrors,
  lobbyEntryFieldError,
} from "./LobbyEntry.schema";

describe("cleanLobbyCode", () => {
  it("uppercases, drops anything but letters and digits, and stops at six", () => {
    expect(cleanLobbyCode(" ab-c 12 3x9")).toBe("ABC123");
  });
});

describe("lobbyEntryFieldError", () => {
  it.each([
    ["lobbyName", "  ", "Enter a name for the lobby."],
    ["lobbyName", "ab", "Use at least 3 characters for the lobby name."],
    ["lobbyName", " Sunday League ", ""],
    ["displayName", "", "Enter your name."],
    ["displayName", "A", "Use at least 2 characters for your name."],
    ["displayName", "A".repeat(25), "Use at most 24 characters for your name."],
    ["displayName", "Asha", ""],
    ["code", "", "Enter the lobby code."],
    [
      "code",
      "ABC12",
      "A lobby code is 6 letters or numbers. Check it with the owner who created the lobby.",
    ],
    ["code", "ABC123", ""],
  ] as const)("%s %j gives %j", (name, value, message) => {
    expect(lobbyEntryFieldError(name, value)).toBe(message);
  });
});

describe("lobbyEntryErrors", () => {
  it("checks only the create form's fields, and treats missing ones as blank", () => {
    expect(lobbyEntryErrors("create", { code: "nope" })).toEqual({
      lobbyName: "Enter a name for the lobby.",
      displayName: "Enter your name.",
    });
  });

  it("is empty when the join form is valid", () => {
    expect(
      lobbyEntryErrors("join", { code: "ABC123", displayName: "Ravi" }),
    ).toEqual({});
  });
});
