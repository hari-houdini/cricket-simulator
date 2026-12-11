import { describe, expect, it } from "vitest";

import {
  FLEX_SLOTS,
  RESERVED_ROLE_PLACES,
} from "../const/squad-composition.const";
import type { PlayerRole } from "../types/player.types";
import {
  describeSquadLock,
  flexSlots,
  owedRolesInWords,
  type PlayerGroup,
  playerGroup,
  type RuleSubject,
  shortSquadLock,
  squadCounts,
  squadLock,
  squadProgress,
  squadZones,
} from "./squad-composition";

const GROUP_TO_FIELDS: Record<
  PlayerGroup,
  Pick<RuleSubject, "category" | "overseas">
> = {
  overseas: { category: "capped", overseas: true },
  "indian-capped": { category: "capped", overseas: false },
  uncapped: { category: "uncapped", overseas: false },
};

/** Builds a rule subject from a role and a group. */
function subject(role: PlayerRole, group: PlayerGroup): RuleSubject {
  return { role, ...GROUP_TO_FIELDS[group] };
}

/** Builds a squad from `[role, group, count]` rows. */
function squad(
  ...rows: readonly (readonly [PlayerRole, PlayerGroup, number])[]
): RuleSubject[] {
  return rows.flatMap(([role, group, count]) =>
    Array.from({ length: count }, () => subject(role, group)),
  );
}

describe("constants", () => {
  it("reserve 11 places by role and leave 4 flex slots", () => {
    expect(RESERVED_ROLE_PLACES).toBe(11);
    expect(FLEX_SLOTS).toBe(4);
  });
});

describe("playerGroup", () => {
  it("puts an overseas player in overseas whatever the category", () => {
    expect(
      playerGroup({ role: "batter", category: "marquee", overseas: true }),
    ).toBe("overseas");
  });
  it("puts an Indian Marquee or Capped player in Indian capped", () => {
    expect(
      playerGroup({ role: "batter", category: "marquee", overseas: false }),
    ).toBe("indian-capped");
    expect(
      playerGroup({ role: "batter", category: "capped", overseas: false }),
    ).toBe("indian-capped");
  });
  it("puts an Indian uncapped player in uncapped", () => {
    expect(
      playerGroup({ role: "batter", category: "uncapped", overseas: false }),
    ).toBe("uncapped");
  });
});

describe("squadCounts", () => {
  it("counts by role and by group", () => {
    const counts = squadCounts(
      squad(
        ["batter", "overseas", 2],
        ["bowler", "uncapped", 1],
        ["wicket-keeper", "indian-capped", 1],
      ),
    );
    expect(counts.roles).toEqual({
      batter: 2,
      bowler: 1,
      "all-rounder": 0,
      "wicket-keeper": 1,
    });
    expect(counts.groups).toEqual({
      overseas: 2,
      "indian-capped": 1,
      uncapped: 1,
    });
  });
});

describe("squadLock", () => {
  it("allows a player when nothing is breached", () => {
    const open = squad(
      ["batter", "indian-capped", 1],
      ["wicket-keeper", "indian-capped", 1],
      ["all-rounder", "indian-capped", 1],
      ["bowler", "indian-capped", 1],
    );
    expect(squadLock(open, subject("bowler", "overseas"))).toBeNull();
  });

  it("locks the overseas group at 6", () => {
    const six = squad(
      ["batter", "overseas", 2],
      ["bowler", "overseas", 2],
      ["wicket-keeper", "overseas", 1],
      ["all-rounder", "overseas", 1],
    );
    expect(squadLock(six, subject("bowler", "overseas"))).toEqual({
      kind: "group-cap",
      group: "overseas",
    });
  });

  it("locks the uncapped group at 5", () => {
    const five = squad(["batter", "uncapped", 3], ["bowler", "uncapped", 2]);
    expect(squadLock(five, subject("bowler", "uncapped"))).toEqual({
      kind: "group-cap",
      group: "uncapped",
    });
  });

  it("locks a role at its minimum once no flex slot is left", () => {
    // 13 bought, 2 places left, owing 1 Wicket-keeper and 1 All-rounder.
    const spent = squad(
      ["batter", "indian-capped", 3],
      ["bowler", "uncapped", 4],
      ["bowler", "overseas", 4],
      ["wicket-keeper", "indian-capped", 1],
      ["all-rounder", "overseas", 1],
    );
    expect(squadLock(spent, subject("batter", "indian-capped"))).toEqual({
      kind: "role",
      role: "batter",
    });
    expect(squadLock(spent, subject("wicket-keeper", "overseas"))).toBeNull();
  });

  it("keeps a role open while a flex slot is left", () => {
    const some = squad(
      ["batter", "indian-capped", 3],
      ["bowler", "uncapped", 4],
      ["wicket-keeper", "indian-capped", 2],
      ["all-rounder", "overseas", 2],
    );
    expect(squadLock(some, subject("batter", "overseas"))).toBeNull();
  });

  it("reserves the places left for the Indian minimums still owed", () => {
    // 12 bought: IC 5, OS 6, UC 1. Owes 3 uncapped with 3 places left.
    const held = squad(
      ["batter", "indian-capped", 3],
      ["wicket-keeper", "indian-capped", 2],
      ["all-rounder", "overseas", 2],
      ["bowler", "overseas", 4],
      ["bowler", "uncapped", 1],
    );
    expect(squadLock(held, subject("bowler", "indian-capped"))).toEqual({
      kind: "reserved",
    });
    expect(squadLock(held, subject("bowler", "uncapped"))).toBeNull();
    expect(squadLock(held, subject("bowler", "overseas"))).toEqual({
      kind: "group-cap",
      group: "overseas",
    });
  });

  it("returns null for a full squad, which is squad-full and not a lock", () => {
    const full = squad(
      ["batter", "indian-capped", 3],
      ["wicket-keeper", "indian-capped", 2],
      ["all-rounder", "uncapped", 2],
      ["bowler", "uncapped", 2],
      ["bowler", "overseas", 6],
    );
    expect(full).toHaveLength(15);
    expect(squadLock(full, subject("batter", "indian-capped"))).toBeNull();
  });
});

describe("squadProgress", () => {
  const spent = squad(
    ["batter", "indian-capped", 3],
    ["bowler", "uncapped", 4],
    ["bowler", "overseas", 4],
    ["wicket-keeper", "indian-capped", 1],
    ["all-rounder", "overseas", 1],
  );

  it("counts flex slots used and left", () => {
    const progress = squadProgress(spent);
    expect(progress.size).toBe(13);
    expect(progress.placesLeft).toBe(2);
    expect(progress.flexUsed).toBe(4);
    expect(progress.flexLeft).toBe(0);
  });

  it("caps flex used at the 4 slots", () => {
    const over = squad(["bowler", "overseas", 9]);
    expect(squadProgress(over).flexUsed).toBe(4);
    expect(squadProgress(over).flexLeft).toBe(0);
  });

  it("marks the roles that can take no more", () => {
    const roles = squadProgress(spent).roles;
    const by = (role: PlayerRole) => roles.find((row) => row.role === role);
    expect(by("batter")?.locked).toBe(true);
    expect(by("bowler")?.locked).toBe(true);
    expect(by("wicket-keeper")?.locked).toBe(false);
    expect(by("all-rounder")?.locked).toBe(false);
    expect(by("bowler")?.minimum).toBe(4);
  });

  it("marks a group at its cap and reports its range", () => {
    const six = squad(["bowler", "overseas", 6]);
    const groups = squadProgress(six).groups;
    const overseas = groups.find((row) => row.group === "overseas");
    expect(overseas).toMatchObject({ have: 6, min: 0, max: 6, atCap: true });
    const indian = groups.find((row) => row.group === "indian-capped");
    expect(indian).toMatchObject({ have: 0, min: 5, max: 6, atCap: false });
  });

  it("locks nothing in a full squad", () => {
    const full = squad(
      ["batter", "indian-capped", 3],
      ["wicket-keeper", "indian-capped", 2],
      ["all-rounder", "uncapped", 2],
      ["bowler", "uncapped", 2],
      ["bowler", "overseas", 6],
    );
    expect(squadProgress(full).roles.every((row) => !row.locked)).toBe(true);
  });
});

describe("owedRolesInWords", () => {
  it("names every owed role in a list", () => {
    expect(owedRolesInWords([])).toBe(
      "3 Batters, 2 Wicket-keepers, 2 All-rounders and 4 Bowlers",
    );
  });
  it("names two owed roles with and", () => {
    const some = squad(
      ["batter", "indian-capped", 3],
      ["bowler", "uncapped", 4],
      ["wicket-keeper", "indian-capped", 1],
      ["all-rounder", "overseas", 1],
    );
    expect(owedRolesInWords(some)).toBe("1 Wicket-keeper and 1 All-rounder");
  });
  it("names a single owed role alone", () => {
    const some = squad(
      ["batter", "indian-capped", 3],
      ["bowler", "uncapped", 4],
      ["wicket-keeper", "indian-capped", 2],
      ["all-rounder", "overseas", 1],
    );
    expect(owedRolesInWords(some)).toBe("1 All-rounder");
  });
  it("is empty when no role is owed", () => {
    const met = squad(
      ["batter", "indian-capped", 3],
      ["bowler", "uncapped", 4],
      ["wicket-keeper", "indian-capped", 2],
      ["all-rounder", "overseas", 2],
    );
    expect(owedRolesInWords(met)).toBe("");
  });
});

describe("describeSquadLock and shortSquadLock", () => {
  const spent = squad(
    ["batter", "indian-capped", 3],
    ["bowler", "uncapped", 4],
    ["bowler", "overseas", 4],
    ["wicket-keeper", "indian-capped", 1],
    ["all-rounder", "overseas", 1],
  );

  it("explains a group cap", () => {
    const lock = { kind: "group-cap", group: "overseas" } as const;
    expect(describeSquadLock(lock, spent)).toBe(
      "You already have 6 overseas players, the most a squad can hold.",
    );
    expect(shortSquadLock(lock)).toBe("Overseas cap reached");
  });

  it("explains a role lock and what the places are kept for", () => {
    const lock = { kind: "role", role: "batter" } as const;
    expect(describeSquadLock(lock, spent)).toBe(
      "Your 4 flex slots are used and Batter is already at its minimum. The 2 places you have left are kept for 1 Wicket-keeper and 1 All-rounder.",
    );
    expect(shortSquadLock(lock)).toBe("Batter slots full");
  });

  it("explains reserved places", () => {
    const lock = { kind: "reserved" } as const;
    expect(describeSquadLock(lock, spent)).toContain("Indian capped");
    expect(shortSquadLock(lock)).toBe("Places reserved");
  });
});

describe("squadZones", () => {
  it("is all empty for a new squad", () => {
    const zones = squadZones(squadCounts([]).groups);
    expect(zones.indianCapped).toEqual([null, null, null, null, null]);
    expect(zones.uncapped).toEqual([null, null, null, null]);
    expect(zones.open).toEqual([null, null, null, null, null, null]);
  });

  it("fills the reserved zones first and sends overseas to the open zone", () => {
    const zones = squadZones(
      squadCounts(
        squad(
          ["batter", "indian-capped", 3],
          ["bowler", "uncapped", 1],
          ["bowler", "overseas", 2],
        ),
      ).groups,
    );
    expect(zones.indianCapped.filter((slot) => slot !== null)).toHaveLength(3);
    expect(zones.uncapped).toEqual(["uncapped", null, null, null]);
    expect(zones.open).toEqual([
      "overseas",
      "overseas",
      null,
      null,
      null,
      null,
    ]);
  });

  it("puts Indian players beyond a minimum in the open zone", () => {
    const zones = squadZones(
      squadCounts(
        squad(
          ["batter", "indian-capped", 6],
          ["bowler", "uncapped", 5],
          ["bowler", "overseas", 1],
        ),
      ).groups,
    );
    expect(zones.indianCapped).toEqual(Array(5).fill("indian-capped"));
    expect(zones.uncapped).toEqual(Array(4).fill("uncapped"));
    expect(zones.open).toEqual([
      "overseas",
      "indian-capped",
      "uncapped",
      null,
      null,
      null,
    ]);
  });
});

describe("flexSlots", () => {
  it("is empty while every role is at or under its minimum", () => {
    expect(flexSlots(squadCounts([]).roles)).toEqual([null, null, null, null]);
  });

  it("fills a flex slot for each player beyond a role minimum, in rule order", () => {
    const roles = squadCounts(
      squad(["batter", "overseas", 4], ["bowler", "overseas", 6]),
    ).roles;
    expect(flexSlots(roles)).toEqual(["batter", "bowler", "bowler", null]);
  });
});
