import { describe, expect, it } from "vitest";

import type { Player } from "../types/player.types";
import { xiCompositionBlock } from "./xi-composition";
import {
  addBlock,
  addToXi,
  autoFillDraft,
  draftFromSaved,
  EMPTY_XI_DRAFT,
  moveInDraft,
  removeFromXi,
  toggleCaptain,
  toggleImpact,
  toggleViceCaptain,
} from "./xi-draft";

/** `os` ids are overseas, `uc` ids uncapped Indian. */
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

describe("draftFromSaved", () => {
  it("starts empty when nothing is saved", () => {
    expect(draftFromSaved(null)).toBe(EMPTY_XI_DRAFT);
  });

  it("copies a saved XI, with or without an impact player", () => {
    const saved = { playerIds: ["a", "b"], captainId: "a", viceCaptainId: "b" };
    expect(draftFromSaved(saved)).toEqual({
      order: ["a", "b"],
      impactId: null,
      captainId: "a",
      viceCaptainId: "b",
    });
    expect(draftFromSaved({ ...saved, impactPlayerId: "z" }).impactId).toBe(
      "z",
    );
  });
});

describe("adding and removing", () => {
  it("adds to the end of the order and refuses a repeat", () => {
    const one = addToXi(EMPTY_XI_DRAFT, squad, "bat1");
    expect(one.order).toEqual(["bat1"]);
    expect(addToXi(one, squad, "bat1")).toBe(one);
  });

  it("stops a player being the impact player once added", () => {
    const withImpact = toggleImpact(EMPTY_XI_DRAFT, "b1");
    expect(addToXi(withImpact, squad, "b1").impactId).toBeNull();
    expect(addToXi(withImpact, squad, "b2").impactId).toBe("b1");
  });

  it("blocks a full XI and a fifth overseas player", () => {
    const full = {
      ...EMPTY_XI_DRAFT,
      order: squad.slice(0, 11).map((item) => item.id),
    };
    expect(addBlock(full, squad, "os-b6")).toBe("full");
    expect(addToXi(full, squad, "os-b6")).toBe(full);
    const four = {
      ...EMPTY_XI_DRAFT,
      order: ["os-ar2", "os-b4", "os-b5", "os-b6"],
    };
    expect(addBlock(four, squad, "os-bat7")).toBe("overseas-cap");
    expect(addBlock(four, squad, "bat1")).toBeNull();
    expect(addBlock(EMPTY_XI_DRAFT, squad, "os-bat7")).toBeNull();
    expect(addBlock(EMPTY_XI_DRAFT, squad, "unknown")).toBeNull();
  });

  it("clears captaincy when a player leaves the XI", () => {
    const draft = {
      order: ["bat1", "bat2"],
      impactId: null,
      captainId: "bat1",
      viceCaptainId: "bat2",
    };
    expect(removeFromXi(draft, "bat1")).toMatchObject({
      order: ["bat2"],
      captainId: null,
      viceCaptainId: "bat2",
    });
    expect(removeFromXi(draft, "bat2")).toMatchObject({
      captainId: "bat1",
      viceCaptainId: null,
    });
  });
});

describe("ordering and roles", () => {
  const draft = {
    order: ["a", "b", "c"],
    impactId: null,
    captainId: null,
    viceCaptainId: null,
  };

  it("moves a player in the order", () => {
    expect(moveInDraft(draft, "a", 2).order).toEqual(["b", "c", "a"]);
  });

  it("toggles captain and vice-captain, never both on one player", () => {
    const captain = toggleCaptain(draft, "a");
    expect(captain.captainId).toBe("a");
    expect(toggleCaptain(captain, "a").captainId).toBeNull();
    const vice = toggleViceCaptain(captain, "a");
    expect(vice).toMatchObject({ captainId: null, viceCaptainId: "a" });
    expect(toggleViceCaptain(vice, "a").viceCaptainId).toBeNull();
    expect(toggleCaptain(vice, "b")).toMatchObject({
      captainId: "b",
      viceCaptainId: "a",
    });
    expect(toggleViceCaptain(captain, "b")).toMatchObject({
      captainId: "a",
      viceCaptainId: "b",
    });
  });

  it("takes the vice-captaincy away when the vice-captain is made captain", () => {
    const vice = toggleViceCaptain(draft, "a");
    expect(toggleCaptain(vice, "a")).toMatchObject({
      captainId: "a",
      viceCaptainId: null,
    });
  });

  it("ignores captaincy for a player outside the XI", () => {
    expect(toggleCaptain(draft, "z")).toBe(draft);
    expect(toggleViceCaptain(draft, "z")).toBe(draft);
  });

  it("names and clears an impact player, never from the XI", () => {
    const named = toggleImpact(draft, "z");
    expect(named.impactId).toBe("z");
    expect(toggleImpact(named, "z").impactId).toBeNull();
    expect(toggleImpact(draft, "a")).toBe(draft);
  });
});

describe("autoFillDraft", () => {
  /** A repeatable roll sequence. */
  function rolls(...values: number[]) {
    let index = 0;
    return () => values[index++ % values.length] ?? 0;
  }

  it("fills a half-picked XI legally, keeping the picks first", () => {
    const result = autoFillDraft(
      { ...EMPTY_XI_DRAFT, order: ["b3", "bat2"], captainId: "bat2" },
      squad,
      rolls(0.3, 0.6, 0.9),
    );

    expect(result?.draft.order).toHaveLength(11);
    expect(result?.draft.order.slice(0, 2)).toEqual(["b3", "bat2"]);
    expect(result?.draft.captainId).toBe("bat2");
    expect(result?.draft.viceCaptainId).not.toBe("bat2");
    expect(result?.draft.impactId).not.toBeNull();
    const players =
      result?.draft.order.flatMap((id) => squad.filter((x) => x.id === id)) ??
      [];
    expect(xiCompositionBlock(players)).toBeNull();
    expect(result?.autoIds).not.toContain("b3");
    expect(result?.autoIds).toContain(result?.draft.impactId);
  });

  it("keeps a captain, vice-captain and impact player the owner already chose", () => {
    const full = {
      order: [
        "bat1",
        "bat2",
        "uc-bat3",
        "uc-bat4",
        "wk1",
        "ar1",
        "os-ar2",
        "b1",
        "b2",
        "b3",
        "os-b4",
      ],
      captainId: "bat1",
      viceCaptainId: "wk1",
      impactId: "wk2",
    };
    const result = autoFillDraft(full, squad, rolls(0.5));

    expect(result?.draft).toEqual(full);
    expect(result?.autoIds).toEqual([]);
  });

  it("re-picks a vice-captain who is also the captain", () => {
    const result = autoFillDraft(
      {
        ...EMPTY_XI_DRAFT,
        order: ["bat1"],
        captainId: "bat2",
        viceCaptainId: "bat2",
      },
      squad,
      rolls(0.1),
    );

    expect(result?.draft.captainId).not.toBe(result?.draft.viceCaptainId);
  });

  it("fills from scratch when the picks make a legal XI impossible", () => {
    const result = autoFillDraft(
      {
        ...EMPTY_XI_DRAFT,
        order: ["os-ar2", "os-b4", "os-b5", "os-b6", "os-bat7"],
      },
      squad,
      rolls(0.4),
    );

    expect(result?.draft.order).toHaveLength(11);
  });

  it("names no impact player when the squad has nobody outside the XI", () => {
    const eleven = squad.filter((item) =>
      [
        "bat1",
        "bat2",
        "uc-bat3",
        "uc-bat4",
        "wk1",
        "ar1",
        "os-ar2",
        "b1",
        "b2",
        "b3",
        "os-b4",
      ].includes(item.id),
    );
    const result = autoFillDraft(EMPTY_XI_DRAFT, eleven, rolls(0.5));

    expect(result?.draft.order).toHaveLength(11);
    expect(result?.draft.impactId).toBeNull();
  });

  it("returns null when the squad cannot field a legal XI", () => {
    expect(
      autoFillDraft(EMPTY_XI_DRAFT, squad.slice(0, 8), rolls(0.2)),
    ).toBeNull();
  });

  it("drops picks that are not in the squad", () => {
    const result = autoFillDraft(
      { ...EMPTY_XI_DRAFT, order: ["ghost"] },
      squad,
      rolls(0.2),
    );

    expect(result?.draft.order).not.toContain("ghost");
  });
});
