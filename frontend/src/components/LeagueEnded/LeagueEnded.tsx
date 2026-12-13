import * as stylex from "@stylexjs/stylex";

import {
  FRANCHISE_COUNT,
  LEAGUE_MATCHES,
  PLAYOFF_PLACES,
} from "../../shared/const/league.const";
import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import { FinalTable } from "../FinalTable/FinalTable";
import { KnockoutResults } from "../KnockoutResults/KnockoutResults";
import { PhaseGateAction } from "../PhaseGate/PhaseGateAction";
import { styles } from "./LeagueEnded.styles";
import type { LeagueEndedProps } from "./LeagueEnded.types";

/**
 * The screen the lobby holds on once the last league match is played, before the playoffs: the
 * final table with the playoff line under fourth, and the admin's one button that starts the
 * playoffs for everyone. Every other owner waits here and sees who they are waiting for.
 *
 * @param props - The lobby, the final table, who the viewer is, and the proceed handler.
 * @returns The screen.
 */
export function LeagueEnded({
  lobbyName,
  code,
  standings,
  owners,
  viewerId,
  isAdmin,
  adminName,
  pending,
  onProceed,
  knockout = null,
}: LeagueEndedProps) {
  const decided = knockout !== null;
  return (
    <section
      aria-labelledby="league-ended-title"
      {...stylex.props(styles.page)}
    >
      <header {...stylex.props(styles.intro)}>
        <p {...stylex.props(styles.status)}>
          <span aria-hidden="true" {...stylex.props(styles.pulse)} />
          <span {...stylex.props(visuallyHidden.hidden)}>Status: </span>
          League ended
        </p>
        <h1 id="league-ended-title" {...stylex.props(styles.title)}>
          {decided ? "The season is decided" : "The league is over"}
        </h1>
        <p {...stylex.props(styles.lede)}>
          {decided
            ? `None of your lobby's franchises finished in the top ${PLAYOFF_PLACES}, so the knockout was played without you. ${
                isAdmin
                  ? "Open the awards ceremony when your lobby is ready."
                  : `${adminName}, the lobby admin, opens the awards ceremony.`
              }`
            : `All ${LEAGUE_MATCHES} matches are played and the top ${PLAYOFF_PLACES} go through. ${
                isAdmin
                  ? "Start the playoffs when your lobby is ready."
                  : `${adminName}, the lobby admin, starts the playoffs.`
              }`}
        </p>
      </header>
      {knockout ? (
        <div {...stylex.props(styles.results)}>
          <KnockoutResults places={knockout} owners={owners} />
        </div>
      ) : null}
      <div {...stylex.props(styles.cols)}>
        {standings === null ? (
          <p aria-busy="true" {...stylex.props(styles.loading)}>
            Loading the final table…
          </p>
        ) : (
          <FinalTable
            standings={standings}
            owners={owners}
            viewerId={viewerId}
          />
        )}
        <aside aria-label="Next phase" {...stylex.props(styles.side)}>
          <h2 {...stylex.props(styles.sideTitle)}>
            {decided ? "Next: the awards" : "Next: the playoffs"}
          </h2>
          <dl {...stylex.props(styles.facts)}>
            <div {...stylex.props(styles.fact)}>
              <dt {...stylex.props(styles.factLabel)}>Matches played</dt>
              <dd {...stylex.props(styles.factValue)}>{LEAGUE_MATCHES}</dd>
            </div>
            <div {...stylex.props(styles.fact)}>
              <dt {...stylex.props(styles.factLabel)}>Teams through</dt>
              <dd {...stylex.props(styles.factValue)}>
                {PLAYOFF_PLACES} of {FRANCHISE_COUNT}
              </dd>
            </div>
          </dl>
          <PhaseGateAction
            isAdmin={isAdmin}
            adminName={adminName}
            actionLabel={
              decided ? "Go to the awards ceremony" : "Start the playoffs"
            }
            waitingFor={
              decided ? "open the awards ceremony" : "start the playoffs"
            }
            pending={pending}
            onProceed={onProceed}
          />
          <p {...stylex.props(styles.note)}>
            {lobbyName} · lobby {code}
          </p>
        </aside>
      </div>
    </section>
  );
}
