import * as stylex from "@stylexjs/stylex";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";

import type { Owner } from "../../shared/types/lobby.types";
import {
  franchiseAbbreviation,
  franchiseName,
} from "../../shared/utils/franchise-label";
import { oversLabel } from "../../shared/utils/innings-balls";
import { summarizeMatch } from "../../shared/utils/match-summary";
import { ownersInFixture } from "../../shared/utils/owner-match";
import { teamAccent } from "../../shared/utils/team-accent";
import { styles } from "./LeagueMatchCard.styles";
import type { LeagueMatchCardProps } from "./LeagueMatchCard.types";

/** One side's score line, in the order a scoreboard prints it. */
type SideScore = {
  readonly runs: number;
  readonly wickets: number;
  readonly balls: number;
};

/**
 * One side of the card: the franchise, the owner's badge if an owner plays here, and the score
 * once the match is done.
 *
 * @param props - The franchise, which side, the owner, the score and whether it won.
 * @returns The side.
 */
function Side({
  franchiseId,
  live,
  away,
  owner,
  viewerId,
  score,
  won,
}: {
  readonly franchiseId: string;
  readonly live: boolean;
  readonly away: boolean;
  readonly owner: Owner | undefined;
  readonly viewerId: string;
  readonly score: SideScore | null;
  readonly won: boolean;
}) {
  const accent = teamAccent(franchiseId);
  const ownerLabel = owner
    ? `${owner.displayName}${owner.guestId === viewerId ? " (you)" : ""}`
    : "";
  return (
    <div
      {...stylex.props(
        styles.side,
        won && styles.sideWin,
        live && styles.sideLive,
        live && (away ? styles.sideLiveAway : styles.sideLiveHome),
      )}
    >
      <span
        aria-hidden="true"
        {...stylex.props(styles.abbr, live && styles.abbrLive)}
      >
        {franchiseAbbreviation(franchiseId)}
      </span>
      <span
        {...stylex.props(
          styles.name,
          live && styles.nameLive,
          won && styles.nameWin,
        )}
      >
        {won ? (
          <span {...stylex.props(visuallyHidden.hidden)}>Winner: </span>
        ) : null}
        {franchiseName(franchiseId)}
      </span>
      {owner ? (
        <span {...stylex.props(styles.own(accent.rgb), live && styles.ownLive)}>
          <i aria-hidden="true" {...stylex.props(styles.ownDot(accent.hex))}>
            {owner.displayName.charAt(0).toUpperCase()}
          </i>
          {ownerLabel}
        </span>
      ) : null}
      {score ? (
        <span {...stylex.props(styles.score)}>
          <b {...stylex.props(styles.scoreRuns)}>
            {score.runs}/{score.wickets}
          </b>{" "}
          <i {...stylex.props(styles.scoreOvers)}>
            ({oversLabel(score.balls)} ov)
          </i>
        </span>
      ) : null}
    </div>
  );
}

/**
 * The words that say which owners play in a fixture, so colour is never the only signal.
 *
 * @param owners - The owners in the fixture, home first.
 * @param viewerId - The guest looking at the card.
 * @returns A phrase, or an empty string when no owner plays.
 */
function ownersPhrase(owners: readonly Owner[], viewerId: string): string {
  const [first, second] = owners;
  const label = (owner: Owner) =>
    `${owner.displayName}${owner.guestId === viewerId ? " (you)" : ""}`;
  if (first && second) {
    return `Owners’ match: ${label(first)} v ${label(second)}`;
  }
  if (first) {
    return first.guestId === viewerId
      ? "Your match"
      : `${first.displayName}’s match`;
  }
  return "";
}

/**
 * A league match, from the diagonal-pill prototype. A live match shows the two teams, the match
 * number and nothing else, so no one reads a result early. A finished match shows the result,
 * both scores with overs, and the Man of the Match with their team. A match with a lobby owner in
 * it says so in words and wears the franchise colours.
 *
 * @param props - The fixture, its position, its status, the owners and the Man of the Match.
 * @returns The list item holding the card.
 */
export function LeagueMatchCard({
  fixture,
  matchNumber,
  leagueLength,
  status,
  owners,
  viewerId,
  manOfTheMatch,
  paused = false,
  fresh = false,
}: LeagueMatchCardProps) {
  const live = status === "live";
  const result = live ? null : fixture.result;
  const home = teamAccent(fixture.homeFranchiseId);
  const away = teamAccent(fixture.awayFranchiseId);
  const homeAbbr = franchiseAbbreviation(fixture.homeFranchiseId);
  const awayAbbr = franchiseAbbreviation(fixture.awayFranchiseId);
  const inMatch = ownersInFixture(fixture, owners);
  const words = ownersPhrase(inMatch, viewerId);
  const homeOwner = owners.find(
    (owner) => owner.franchiseId === fixture.homeFranchiseId,
  );
  const awayOwner = owners.find(
    (owner) => owner.franchiseId === fixture.awayFranchiseId,
  );
  const headId = `match-${matchNumber}`;
  const homeScore: SideScore | null = result
    ? {
        runs: result.homeRuns,
        wickets: result.homeWickets,
        balls: result.homeLegalBalls,
      }
    : null;
  const awayScore: SideScore | null = result
    ? {
        runs: result.awayRuns,
        wickets: result.awayWickets,
        balls: result.awayLegalBalls,
      }
    : null;
  const ownerAccents = inMatch.map((owner) => teamAccent(owner.franchiseId));
  const [firstAccent, secondAccent] = ownerAccents;

  return (
    <li {...stylex.props(styles.item)}>
      <article
        aria-labelledby={headId}
        {...stylex.props(
          styles.card,
          live ? styles.cardLive : styles.cardDone(home.rgb, away.rgb),
          fresh && styles.cardEnter,
        )}
      >
        <header {...stylex.props(styles.head, live && styles.headLive)}>
          <h3 id={headId} {...stylex.props(styles.title)}>
            Match {matchNumber}{" "}
            <span {...stylex.props(styles.of)}>of {leagueLength}</span>
          </h3>
          {live ? (
            <span
              {...stylex.props(
                styles.chip,
                paused ? styles.chipPaused : styles.chipLive,
              )}
            >
              <span
                aria-hidden="true"
                {...stylex.props(paused ? styles.pausedMark : styles.pulse)}
              />
              {paused ? "Paused" : "In progress"}
            </span>
          ) : (
            <span {...stylex.props(styles.chip, styles.chipDone)}>Final</span>
          )}
        </header>
        {words ? (
          <p {...stylex.props(styles.yours, live && styles.yoursLive)}>
            {firstAccent ? (
              <span
                aria-hidden="true"
                {...stylex.props(
                  secondAccent
                    ? styles.dotTwo(firstAccent.hex, secondAccent.hex)
                    : styles.dotOne(firstAccent.hex),
                )}
              />
            ) : null}
            {words}
          </p>
        ) : null}
        <div
          {...stylex.props(
            styles.sides,
            live && styles.sidesLive,
            live && styles.sidesTint(home.rgb, away.rgb),
          )}
        >
          {live ? (
            <>
              <span aria-hidden="true" {...stylex.props(styles.seam)} />
              <span aria-hidden="true" {...stylex.props(styles.glint)} />
            </>
          ) : null}
          <Side
            franchiseId={fixture.homeFranchiseId}
            live={live}
            away={false}
            owner={homeOwner}
            viewerId={viewerId}
            score={homeScore}
            won={result?.winnerFranchiseId === fixture.homeFranchiseId}
          />
          <span
            aria-hidden="true"
            {...stylex.props(styles.versus, live && styles.versusLive)}
          >
            v
          </span>
          <Side
            franchiseId={fixture.awayFranchiseId}
            live={live}
            away
            owner={awayOwner}
            viewerId={viewerId}
            score={awayScore}
            won={result?.winnerFranchiseId === fixture.awayFranchiseId}
          />
        </div>
        <p {...stylex.props(visuallyHidden.hidden)}>
          {franchiseName(fixture.homeFranchiseId)} versus{" "}
          {franchiseName(fixture.awayFranchiseId)}
          {live ? ", in progress." : "."}
        </p>
        {result ? (
          <>
            <p {...stylex.props(styles.res)}>
              <strong {...stylex.props(styles.resStrong)}>
                {summarizeMatch(homeAbbr, awayAbbr, result)}
              </strong>
            </p>
            {manOfTheMatch ? (
              <p {...stylex.props(styles.mom)}>
                <span {...stylex.props(styles.momLabel)}>Man of the Match</span>{" "}
                <strong {...stylex.props(styles.momName)}>
                  {manOfTheMatch.name}
                </strong>{" "}
                <em {...stylex.props(styles.momTeam)}>
                  <abbr title={franchiseName(manOfTheMatch.franchiseId)}>
                    {franchiseAbbreviation(manOfTheMatch.franchiseId)}
                  </abbr>
                </em>
              </p>
            ) : null}
          </>
        ) : (
          <p {...stylex.props(styles.wait)}>
            {paused
              ? "Paused. Play resumes when the substitution is locked."
              : "Result after the last ball."}
          </p>
        )}
      </article>
    </li>
  );
}
