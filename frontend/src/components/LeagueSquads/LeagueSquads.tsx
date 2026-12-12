"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import type { Lineup } from "../../shared/types/lineup.types";
import type { Player } from "../../shared/types/player.types";
import { describeApiError } from "../../shared/utils/describe-api-error";
import { franchiseName } from "../../shared/utils/franchise-label";
import { teamAccent } from "../../shared/utils/team-accent";
import { xiAt } from "../../shared/utils/xi-at";
import { Drawer } from "../Drawer/Drawer";
import { useGuestSession } from "../GuestSessionProvider/GuestSessionProvider";
import { styles } from "./LeagueSquads.styles";
import type { LeagueSquadsProps } from "./LeagueSquads.types";

/** The short and the long name of each role. */
const ROLE: Record<Player["role"], { short: string; long: string }> = {
  batter: { short: "BAT", long: "Batter" },
  "wicket-keeper": { short: "WK", long: "Wicket-keeper" },
  "all-rounder": { short: "AR", long: "All-rounder" },
  bowler: { short: "BWL", long: "Bowler" },
};

/**
 * One player's row in an XI or bench list.
 *
 * @param props - The player and their captain tag.
 * @returns A list item.
 */
function Row({
  player,
  tag,
}: {
  readonly player: Player;
  readonly tag: "C" | "VC" | null;
}) {
  return (
    <li {...stylex.props(styles.row)}>
      <span aria-hidden="true" {...stylex.props(styles.role)}>
        {ROLE[player.role].short}
      </span>
      <span {...stylex.props(styles.pn)}>
        <span {...stylex.props(visuallyHidden.hidden)}>
          {ROLE[player.role].long},{" "}
        </span>
        {player.name}
      </span>
      {player.overseas ? (
        <abbr title="Overseas" {...stylex.props(styles.badge)}>
          OS
        </abbr>
      ) : (
        <span />
      )}
      {tag ? (
        <abbr
          title={tag === "C" ? "Captain" : "Vice-captain"}
          {...stylex.props(styles.badge, styles.badgeCap)}
        >
          {tag}
        </abbr>
      ) : (
        <span />
      )}
    </li>
  );
}

/**
 * The squads button and the drawer it opens: each lobby player, with the XI they field as it
 * stood at the match the viewer has reached, and the bench behind it. The first squad starts open.
 * Each card is a native `details`, so it works from the keyboard and reads well to a screen reader.
 *
 * @param props - The lobby code, the lobby, the viewer and the point to read the XIs at.
 * @returns The button, and the drawer while it is open.
 */
export function LeagueSquads({
  code,
  lobby,
  guestId,
  point,
}: LeagueSquadsProps) {
  const { api } = useGuestSession();
  const [open, setOpen] = useState(false);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [lineups, setLineups] = useState<Lineup[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    api
      .getLineups(code)
      .then((loaded) => {
        if (!cancelled) {
          setLineups(loaded);
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(describeApiError(caught));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [api, code, open]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={(event) => {
          setOpener(event.currentTarget);
          setOpen(true);
        }}
        {...stylex.props(styles.open)}
      >
        Squads and XIs
      </button>
      {open ? (
        <Drawer
          title="Squads and XIs"
          opener={opener}
          onClose={() => setOpen(false)}
        >
          {lineups === null ? (
            error ? (
              <p role="alert">{error}</p>
            ) : (
              <p aria-busy="true" {...stylex.props(styles.note)}>
                Loading…
              </p>
            )
          ) : (
            <ul {...stylex.props(styles.list)}>
              {lobby.owners.map((owner, index) => {
                const lineup = lineups.find(
                  (item) => item.guestId === owner.guestId,
                );
                const accent = teamAccent(owner.franchiseId);
                const xi = lineup
                  ? xiAt(
                      lineup.startingXi,
                      lobby.substitutions,
                      owner.guestId,
                      point,
                    )
                  : null;
                const byId = new Map(
                  (lineup?.players ?? []).map((player) => [player.id, player]),
                );
                const inXi = (xi?.playerIds ?? [])
                  .map((id) => byId.get(id))
                  .filter((player): player is Player => player !== undefined);
                const bench = (lineup?.players ?? []).filter(
                  (player) => !xi?.playerIds.includes(player.id),
                );
                const status = lobby.substituting.includes(owner.guestId)
                  ? "Subbing now"
                  : lobby.substitutions.some(
                        (record) => record.guestId === owner.guestId,
                      )
                    ? "Sub used"
                    : "Sub available";
                return (
                  <li key={owner.guestId}>
                    <details open={index === 0} {...stylex.props(styles.sq)}>
                      <summary {...stylex.props(styles.summary)}>
                        <span
                          aria-hidden="true"
                          {...stylex.props(styles.av(accent.hex))}
                        >
                          {owner.displayName.charAt(0).toUpperCase()}
                        </span>
                        <span {...stylex.props(styles.sn)}>
                          {owner.displayName}
                          {owner.guestId === guestId ? " (you)" : ""}
                          <em {...stylex.props(styles.team)}>
                            {owner.franchiseId
                              ? franchiseName(owner.franchiseId)
                              : "No franchise"}
                          </em>
                        </span>
                        <span {...stylex.props(styles.tag)}>{status}</span>
                      </summary>
                      {xi ? (
                        <>
                          <h3 {...stylex.props(styles.gh)}>Playing XI</h3>
                          <ol {...stylex.props(styles.xi)}>
                            {inXi.map((player) => (
                              <Row
                                key={player.id}
                                player={player}
                                tag={
                                  player.id === xi.captainId
                                    ? "C"
                                    : player.id === xi.viceCaptainId
                                      ? "VC"
                                      : null
                                }
                              />
                            ))}
                          </ol>
                          <h3 {...stylex.props(styles.gh)}>Bench</h3>
                          <ol {...stylex.props(styles.xi)}>
                            {bench.map((player) => (
                              <Row key={player.id} player={player} tag={null} />
                            ))}
                          </ol>
                        </>
                      ) : (
                        <p {...stylex.props(styles.note)}>
                          No starting XI saved yet.
                        </p>
                      )}
                    </details>
                  </li>
                );
              })}
            </ul>
          )}
        </Drawer>
      ) : null}
    </>
  );
}
