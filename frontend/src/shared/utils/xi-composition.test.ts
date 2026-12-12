import { describe, expect, it } from "vitest";

import type { Player } from "../types/player.types";
import { completeXi, xiCompositionBlock, xiProgress } from "./xi-composition";

/**
 * Builds a player. `os` ids are overseas, `uc` ids are uncapped Indian, and the
 * rating is the batting value so a strongest fill is predictable.
 */
function p(id: string, role: Player["role"], rating = 50): Player {
  return {
    id,
    name: id,
    franchiseId: "csk",
    role,
    category: id.startsWith("uc") ? "uncapped" : "capped",
    retired: false,
    overseas: id.startsWith("os"),
    batting: rating,
    bowling: 0,
    fielding: 0,
    basePrice: 2000,
  };
}

/** A 15-player squad with a legal XI inside it. */
const squad: Player[] = [
  p("bat1", "batter", 90),
  p("bat2", "batter", 80),
  p("uc-bat3", "batter", 70),
  p("uc-bat4", "batter", 60),
  p("wk1", "wicket-keeper", 75),
  p("wk2", "wicket-keeper", 40),
  p("ar1", "all-rounder", 85),
  p("os-ar2", "all-rounder", 65),
  p("b1", "bowler", 55),
  p("b2", "bowler", 45),
  p("b3", "bowler", 35),
  p("os-b4", "bowler", 30),
  p("os-b5", "bowler", 25),
  p("os-b6", "bowler", 20),
  p("os-bat7", "batter", 10),
];

describe("xiProgress", () => {
  it("counts roles, overseas and uncapped players, and the flex slots used", () => {
    const progress = xiProgress([
      p("bat1", "batter"),
      p("bat2", "batter"),
      p("bat3", "batter"),
      p("bat4", "batter"),
      p("wk1", "wicket-keeper"),
      p("os-b1", "bowler"),
    ]);

    expect(progress.size).toBe(6);
    expect(progress.roles.map((role) => role.have)).toEqual([4, 1, 0, 1]);
    expect(progress.flexUsed).toBe(1);
    expect(progress.overseas).toBe(1);
    expect(progress.uncapped).toBe(0);
    expect(progress.uncappedMet).toBe(false);
    expect(progress.overseasOk).toBe(true);
  });

  it("caps the flex slots at two and flags too many overseas", () => {
    const many = Array.from({ length: 11 }, (_, index) =>
      p(`os${index}`, "batter"),
    );
    const progress = xiProgress(many);

    expect(progress.flexUsed).toBe(2);
    expect(progress.overseasOk).toBe(false);
  });

  it("starts at nothing", () => {
    const progress = xiProgress([]);

    expect(progress.flexUsed).toBe(0);
    expect(progress.roles.every((role) => !role.met)).toBe(true);
  });
});

describe("xiCompositionBlock", () => {
  const legal = [
    squad[0],
    squad[1],
    squad[2],
    squad[3],
    squad[4],
    squad[6],
    squad[7],
    squad[8],
    squad[9],
    squad[10],
    squad[11],
  ] as Player[];

  it("accepts a legal XI", () => {
    expect(xiCompositionBlock(legal)).toBeNull();
  });

  it("names each broken rule in order", () => {
    const swap = (out: string, into: Player) =>
      legal.map((item) => (item.id === out ? into : item));
    expect(
      xiCompositionBlock(
        legal.map((item) =>
          item.id === "bat1" || item.id === "bat2"
            ? p(`x${item.id}`, "bowler")
            : item,
        ),
      ),
    ).toBe("too-few-batters");
    expect(xiCompositionBlock(swap("wk1", p("x", "batter")))).toBe(
      "no-wicket-keeper",
    );
    expect(xiCompositionBlock(swap("ar1", p("x", "batter")))).toBe(
      "too-few-all-rounders",
    );
    expect(
      xiCompositionBlock(
        legal.map((item) =>
          item.id === "b1" || item.id === "b2"
            ? p(`y${item.id}`, "batter")
            : item,
        ),
      ),
    ).toBe("too-few-bowlers");
    expect(xiCompositionBlock(swap("uc-bat3", p("uc-x", "batter")))).toBeNull();
    expect(
      xiCompositionBlock(
        legal.map((item) =>
          item.id.startsWith("uc") ? p(`z${item.id}`, item.role) : item,
        ),
      ),
    ).toBe("too-few-uncapped");
    const over = legal.map((item) =>
      ["bat1", "bat2", "b1"].includes(item.id)
        ? p(`os-${item.id}`, item.role)
        : item,
    );
    expect(xiCompositionBlock(over)).toBe("too-many-overseas");
  });
});

describe("completeXi", () => {
  it("fills the strongest legal XI when nothing is kept", () => {
    const ids = completeXi(squad, []);

    expect(ids).toHaveLength(11);
    expect(ids?.[0]).toBe("bat1");
    expect(ids).toContain("ar1");
  });

  it("finds the strongest XI whatever order the squad is listed in", () => {
    expect(completeXi([...squad].reverse(), [])).toEqual(completeXi(squad, []));
  });

  it("keeps the kept players first, in their order", () => {
    const ids = completeXi(squad, ["b3", "wk1"]);

    expect(ids?.slice(0, 2)).toEqual(["b3", "wk1"]);
    expect(ids).toHaveLength(11);
  });

  it("fills at random but still legally, picking by the given number", () => {
    const first = completeXi(squad, ["bat2"], 0);
    const last = completeXi(squad, ["bat2"], 0.999);

    for (const ids of [first, last]) {
      const players = ids?.flatMap((id) =>
        squad.filter((item) => item.id === id),
      );
      expect(players && xiCompositionBlock(players)).toBeNull();
    }
    expect(first).not.toEqual(last);
  });

  it("returns null when kept players make a legal XI impossible", () => {
    expect(
      completeXi(squad, ["os-b4", "os-b5", "os-b6", "os-bat7", "os-ar2"]),
    ).toBeNull();
  });

  it("ignores ids that are not in the squad, and refuses a kept list over eleven", () => {
    expect(completeXi(squad, ["ghost"])).toHaveLength(11);
    expect(
      completeXi(
        squad,
        squad.slice(0, 12).map((item) => item.id),
      ),
    ).toBeNull();
  });

  it("returns null when the squad is too small", () => {
    expect(completeXi(squad.slice(0, 9), [])).toBeNull();
  });
});
