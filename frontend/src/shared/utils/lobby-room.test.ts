import { describe, expect, it } from "vitest";

import type { Owner } from "../types/lobby.types";
import {
  claimAction,
  franchiseHolder,
  franchiseTone,
  lobbyAdmin,
} from "./lobby-room";

const asha: Owner = { guestId: "a", displayName: "Asha", franchiseId: "mi" };
const ravi: Owner = { guestId: "r", displayName: "Ravi", franchiseId: null };
const owners = [asha, ravi];

describe("lobbyAdmin", () => {
  it("is the first owner", () => {
    expect(lobbyAdmin(owners)).toBe(asha);
  });
  it("is null for an empty lobby", () => {
    expect(lobbyAdmin([])).toBeNull();
  });
});

describe("franchiseHolder", () => {
  it("finds the holder, or nothing for a free franchise", () => {
    expect(franchiseHolder(owners, "mi")).toBe(asha);
    expect(franchiseHolder(owners, "csk")).toBeUndefined();
  });
});

describe("franchiseTone", () => {
  const base = { owners, guestId: "r" };
  it("is taken when another owner holds it", () => {
    expect(franchiseTone({ ...base, franchiseId: "mi", selected: null })).toBe(
      "taken",
    );
  });
  it("is yours when the viewer holds it", () => {
    expect(
      franchiseTone({
        ...base,
        guestId: "a",
        franchiseId: "mi",
        selected: null,
      }),
    ).toBe("yours");
  });
  it("is picked when chosen but free", () => {
    expect(
      franchiseTone({ ...base, franchiseId: "csk", selected: "csk" }),
    ).toBe("picked");
  });
  it("is open otherwise", () => {
    expect(
      franchiseTone({ ...base, franchiseId: "csk", selected: "rcb" }),
    ).toBe("open");
  });
});

describe("claimAction", () => {
  it("has nothing to do with no choice and no lock", () => {
    expect(claimAction({ held: null, selected: null })).toEqual({
      kind: "none",
    });
  });
  it("locks a first choice", () => {
    expect(claimAction({ held: null, selected: "csk" })).toEqual({
      kind: "lock",
      franchiseId: "csk",
    });
  });
  it("moves to another free franchise", () => {
    expect(claimAction({ held: "mi", selected: "csk" })).toEqual({
      kind: "move",
      franchiseId: "csk",
    });
  });
  it("is locked when the choice is the held franchise", () => {
    expect(claimAction({ held: "mi", selected: "mi" })).toEqual({
      kind: "locked",
      franchiseId: "mi",
    });
  });
  it("is locked when only a lock is held", () => {
    expect(claimAction({ held: "mi", selected: null })).toEqual({
      kind: "locked",
      franchiseId: "mi",
    });
  });
});
