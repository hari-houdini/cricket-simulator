"use client";

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import type { KnockoutPlaces } from "../../components/KnockoutResults/KnockoutResults.types";
import { LeagueEnded } from "../../components/LeagueEnded/LeagueEnded";
import type { LeagueEndedProps } from "../../components/LeagueEnded/LeagueEnded.types";
import { styles } from "./ProtoLeagueEnded.styles";

/**
 * A stand-in for the knockout's result, taken from the table: the top four finish in table order.
 * The real result comes from the backend once it plays the knockout for a lobby in which no owner
 * qualified. Until then this lets the screen be seen.
 *
 * @param standings - The final table, best first.
 * @returns The four places, or null while the table is loading.
 */
function previewPlaces(
  standings: LeagueEndedProps["standings"],
): KnockoutPlaces | null {
  const [first, second, third, fourth] = standings ?? [];
  if (!first || !second || !third || !fourth) {
    return null;
  }
  return {
    champion: first.franchiseId,
    runnerUp: second.franchiseId,
    third: third.franchiseId,
    fourth: fourth.franchiseId,
  };
}

/**
 * The league-ended screen with a prototype bar above it: a switch that previews the case where no
 * owner qualified.
 *
 * @param props - The league-ended props.
 * @returns The bar and the screen.
 */
export function ProtoLeagueEnded(props: LeagueEndedProps) {
  const [preview, setPreview] = useState(true);
  const knockout = preview ? previewPlaces(props.standings) : null;
  return (
    <>
      <div {...stylex.props(styles.bar)}>
        <label {...stylex.props(styles.check)}>
          <input
            type="checkbox"
            checked={preview}
            onChange={(event) => setPreview(event.target.checked)}
          />
          Preview: no owner qualified
        </label>
      </div>
      <LeagueEnded {...props} knockout={knockout} />
    </>
  );
}
