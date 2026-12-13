import type { CSSProperties } from "react";

import { teamAccent } from "./team-accent";

/**
 * The inline custom properties that hand a franchise's colour to a StyleX rule: `--team` as a hex
 * and `--team-rgb` as an `r,g,b` triplet for tints. A rule reads them with `var(--team)`, which
 * keeps one static style per component instead of one per franchise.
 *
 * @param franchiseId - The franchise id, or `null` for an owner who has not picked one.
 * @returns A style object to put on the element that wears the colour.
 */
export function teamStyle(franchiseId: string | null): CSSProperties {
  const accent = teamAccent(franchiseId);
  return {
    "--team": accent.hex,
    "--team-rgb": accent.rgb,
  } as CSSProperties;
}
