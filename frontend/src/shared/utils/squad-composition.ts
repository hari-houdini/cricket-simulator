import { SQUAD_SIZE } from "../const/auction.const";
import { PLAYER_ROLE_LABELS } from "../const/player.const";
import {
  FLEX_SLOTS,
  GROUP_LIMITS,
  INDIAN_PLACES,
  PLAYER_GROUP_LABELS,
  PLAYER_GROUPS,
  ROLE_MINIMUMS,
  SQUAD_ROLE_ORDER,
} from "../const/squad-composition.const";
import type { Player, PlayerRole } from "../types/player.types";

/** One of the three origin groups, from {@link PLAYER_GROUPS}. */
export type PlayerGroup = (typeof PLAYER_GROUPS)[number];

/** The fields of a player the squad rules read. */
export type RuleSubject = Pick<Player, "role" | "category" | "overseas">;

/**
 * Why a player is locked for an owner. `group-cap` names the group already at
 * its cap. `role` names a role whose minimum is met while no flex slot is left.
 * `reserved` means the places left are kept for Indian capped or uncapped
 * players the owner still needs.
 */
export type SquadLock =
  | { readonly kind: "group-cap"; readonly group: PlayerGroup }
  | { readonly kind: "role"; readonly role: PlayerRole }
  | { readonly kind: "reserved" };

/** How many players a squad holds in each role and each group. */
export type SquadCounts = {
  readonly roles: Readonly<Record<PlayerRole, number>>;
  readonly groups: Readonly<Record<PlayerGroup, number>>;
};

/** One role's progress towards its minimum. */
export type RoleProgress = {
  readonly role: PlayerRole;
  readonly have: number;
  readonly minimum: number;
  /** True when no more of this role can be bought: minimum met, no flex slot to spend. */
  readonly locked: boolean;
};

/** One group's progress against its range. */
export type GroupProgress = {
  readonly group: PlayerGroup;
  readonly have: number;
  readonly min: number;
  readonly max: number;
  /** True when the group is at its cap, so no more of it can be bought. */
  readonly atCap: boolean;
};

/** A squad measured against the rules, ready for display. */
export type SquadProgress = {
  readonly size: number;
  readonly placesLeft: number;
  readonly flexUsed: number;
  readonly flexLeft: number;
  readonly roles: readonly RoleProgress[];
  readonly groups: readonly GroupProgress[];
};

/**
 * The origin group a player counts in. Overseas wins over the category, so an
 * overseas Marquee player is overseas, not Indian capped.
 *
 * @param player - The player to place.
 * @returns The one group the player belongs to.
 */
export function playerGroup(player: RuleSubject): PlayerGroup {
  if (player.overseas) {
    return "overseas";
  }
  return player.category === "uncapped" ? "uncapped" : "indian-capped";
}

/**
 * Counts a squad by role and by group.
 *
 * @param squad - The players to count.
 * @returns The count in every role and every group, zero where none.
 */
export function squadCounts(squad: readonly RuleSubject[]): SquadCounts {
  const roles: Record<PlayerRole, number> = {
    batter: 0,
    bowler: 0,
    "all-rounder": 0,
    "wicket-keeper": 0,
  };
  const groups: Record<PlayerGroup, number> = {
    overseas: 0,
    "indian-capped": 0,
    uncapped: 0,
  };
  for (const player of squad) {
    roles[player.role] += 1;
    groups[playerGroup(player)] += 1;
  }
  return { roles, groups };
}

/**
 * Places the squad still owes to role minimums.
 *
 * @param roles - The count in each role.
 * @returns The sum of the shortfalls across the four roles.
 */
function roleShortfall(roles: Readonly<Record<PlayerRole, number>>): number {
  return SQUAD_ROLE_ORDER.reduce(
    (total, role) => total + Math.max(0, ROLE_MINIMUMS[role] - roles[role]),
    0,
  );
}

/**
 * Places the squad still owes to the Indian capped and uncapped minimums.
 *
 * @param groups - The count in each group.
 * @returns The sum of the two shortfalls.
 */
function groupShortfall(groups: Readonly<Record<PlayerGroup, number>>): number {
  return (["indian-capped", "uncapped"] as const).reduce(
    (total, group) =>
      total + Math.max(0, GROUP_LIMITS[group].min - groups[group]),
    0,
  );
}

/**
 * Whether one more player of this role would leave too few places for the
 * role minimums still owed.
 *
 * @param squad - The squad now.
 * @param role - The role of the next player.
 * @returns True when the purchase would strand a role minimum.
 */
function strandsRole(squad: readonly RuleSubject[], role: PlayerRole): boolean {
  const { roles } = squadCounts(squad);
  const after = { ...roles, [role]: roles[role] + 1 };
  return roleShortfall(after) > SQUAD_SIZE - squad.length - 1;
}

/**
 * Decides whether a squad may still buy a player. A player is locked when the
 * squad is already at a group cap, or when buying them would leave fewer places
 * than the role minimums, or the Indian capped and uncapped minimums, still
 * need. The two minimum checks are separate, because one place can serve one
 * role and one group at once (`docs/adr/0011-squad-composition-rules.md`).
 *
 * @param squad - The owner's squad now.
 * @param player - The player on the lot.
 * @returns Why the player is locked, or null when the owner may bid. A full
 *   squad also returns null: that is `squad-full`, not a lock.
 */
export function squadLock(
  squad: readonly RuleSubject[],
  player: RuleSubject,
): SquadLock | null {
  if (squad.length >= SQUAD_SIZE) {
    return null;
  }
  const group = playerGroup(player);
  const { groups } = squadCounts(squad);
  if (groups[group] >= GROUP_LIMITS[group].max) {
    return { kind: "group-cap", group };
  }
  if (strandsRole(squad, player.role)) {
    return { kind: "role", role: player.role };
  }
  const afterGroups = { ...groups, [group]: groups[group] + 1 };
  if (groupShortfall(afterGroups) > SQUAD_SIZE - squad.length - 1) {
    return { kind: "reserved" };
  }
  return null;
}

/**
 * Measures a squad against the rules for display: each role's minimum, the flex
 * slots, each group's range, and what is locked.
 *
 * @param squad - The squad to measure.
 * @returns The progress in every role and group.
 */
export function squadProgress(squad: readonly RuleSubject[]): SquadProgress {
  const { roles, groups } = squadCounts(squad);
  const extra = SQUAD_ROLE_ORDER.reduce(
    (total, role) => total + Math.max(0, roles[role] - ROLE_MINIMUMS[role]),
    0,
  );
  return {
    size: squad.length,
    placesLeft: SQUAD_SIZE - squad.length,
    flexUsed: Math.min(FLEX_SLOTS, extra),
    flexLeft: Math.max(0, FLEX_SLOTS - extra),
    roles: SQUAD_ROLE_ORDER.map((role) => ({
      role,
      have: roles[role],
      minimum: ROLE_MINIMUMS[role],
      locked:
        roles[role] >= ROLE_MINIMUMS[role] &&
        squad.length < SQUAD_SIZE &&
        strandsRole(squad, role),
    })),
    groups: PLAYER_GROUPS.map((group) => ({
      group,
      have: groups[group],
      min: GROUP_LIMITS[group].min,
      max: GROUP_LIMITS[group].max,
      atCap: groups[group] >= GROUP_LIMITS[group].max,
    })),
  };
}

/**
 * The shortfalls an owner still owes, in words: "1 Wicket-keeper and 1
 * All-rounder". Used to say what the places left are kept for.
 *
 * @param squad - The squad now.
 * @returns A sentence fragment, or an empty string when no role is owed.
 */
export function owedRolesInWords(squad: readonly RuleSubject[]): string {
  const { roles } = squadCounts(squad);
  const parts = SQUAD_ROLE_ORDER.flatMap((role) => {
    const owed = ROLE_MINIMUMS[role] - roles[role];
    return owed > 0
      ? [`${owed} ${PLAYER_ROLE_LABELS[role]}${owed > 1 ? "s" : ""}`]
      : [];
  });
  const last = parts.pop();
  if (last === undefined) {
    return "";
  }
  return parts.length === 0 ? last : `${parts.join(", ")} and ${last}`;
}

/**
 * Explains a lock in a sentence for the bid note and the screen reader.
 *
 * @param lock - The lock to explain.
 * @param squad - The owner's squad, so the sentence can say what is owed.
 * @returns A plain sentence that names the rule, not just the outcome.
 */
export function describeSquadLock(
  lock: SquadLock,
  squad: readonly RuleSubject[],
): string {
  switch (lock.kind) {
    case "group-cap": {
      const label = PLAYER_GROUP_LABELS[lock.group].toLowerCase();
      const { max } = GROUP_LIMITS[lock.group];
      return `You already have ${max} ${label} players, the most a squad can hold.`;
    }
    case "role": {
      const role = PLAYER_ROLE_LABELS[lock.role];
      return `Your ${FLEX_SLOTS} flex slots are used and ${role} is already at its minimum. The ${SQUAD_SIZE - squad.length} places you have left are kept for ${owedRolesInWords(squad)}.`;
    }
    case "reserved":
      return "The places you have left are kept for the Indian capped and uncapped players you still need.";
  }
}

/**
 * A short label for the bid button when a player is locked.
 *
 * @param lock - The lock to name.
 * @returns A few words, such as "Batter slots full".
 */
export function shortSquadLock(lock: SquadLock): string {
  switch (lock.kind) {
    case "group-cap":
      return `${PLAYER_GROUP_LABELS[lock.group]} cap reached`;
    case "role":
      return `${PLAYER_ROLE_LABELS[lock.role]} slots full`;
    case "reserved":
      return "Places reserved";
  }
}

/** The squad drawn as three zones of slots, each slot filled by a group or empty. */
export type SquadZones = {
  /** The 5 places reserved for Indian capped players. */
  readonly indianCapped: readonly (PlayerGroup | null)[];
  /** The 4 places reserved for uncapped players. */
  readonly uncapped: readonly (PlayerGroup | null)[];
  /** The 6 open places: overseas players, and Indian players beyond their minimum. */
  readonly open: readonly (PlayerGroup | null)[];
};

/**
 * Lays a squad out as the three zones: the places reserved for Indian capped
 * and uncapped players, and the open places where overseas players and any
 * Indian player beyond a minimum sit. The overseas cap shows as the open zone
 * filling up.
 *
 * @param groups - The count in each group, from {@link squadCounts}.
 * @returns Each zone's slots, filled in order and `null` where empty.
 */
export function squadZones(
  groups: Readonly<Record<PlayerGroup, number>>,
): SquadZones {
  const reservedIc = GROUP_LIMITS["indian-capped"].min;
  const reservedUc = GROUP_LIMITS.uncapped.min;
  const fill = (
    group: PlayerGroup,
    count: number,
  ): readonly (PlayerGroup | null)[] =>
    Array.from({ length: count }, () => group);
  const pad = (
    slots: readonly (PlayerGroup | null)[],
    size: number,
  ): readonly (PlayerGroup | null)[] =>
    Array.from({ length: size }, (_, index) => slots[index] ?? null);
  return {
    indianCapped: pad(
      fill("indian-capped", groups["indian-capped"]),
      reservedIc,
    ),
    uncapped: pad(fill("uncapped", groups.uncapped), reservedUc),
    open: pad(
      [
        ...fill("overseas", groups.overseas),
        ...fill(
          "indian-capped",
          Math.max(0, groups["indian-capped"] - reservedIc),
        ),
        ...fill("uncapped", Math.max(0, groups.uncapped - reservedUc)),
      ],
      SQUAD_SIZE - INDIAN_PLACES,
    ),
  };
}

/**
 * The 4 flex slots, each filled by the role of a player beyond a role minimum,
 * in rule order, or empty.
 *
 * @param roles - The count in each role, from {@link squadCounts}.
 * @returns Four slots: a role, or `null` where the flex slot is unused.
 */
export function flexSlots(
  roles: Readonly<Record<PlayerRole, number>>,
): readonly (PlayerRole | null)[] {
  const extras = SQUAD_ROLE_ORDER.flatMap((role) =>
    Array.from(
      { length: Math.max(0, roles[role] - ROLE_MINIMUMS[role]) },
      () => role,
    ),
  );
  return Array.from(
    { length: FLEX_SLOTS },
    (_, index) => extras[index] ?? null,
  );
}
