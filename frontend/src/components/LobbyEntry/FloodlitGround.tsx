"use client";

import * as stylex from "@stylexjs/stylex";
import { type RefObject, useRef } from "react";

import {
  BULB_ORDER,
  BULB_STEP_MS,
  FIELDER_ENTRY_MS,
  FIELDER_STEP_MS,
  FIELDERS,
  FLARE_STEP_MS,
  LAMP_DELAY_MS,
} from "./FloodlitGround.const";
import { useFollowingFloodlights } from "./FloodlitGround.motion";
import { styles } from "./FloodlitGround.styles";
import type { LobbyEntryMode } from "./LobbyEntry.types";

/** The two floodlight banks, left then right. */
const SIDES = ["left", "right"] as const;

/**
 * The floodlit ground behind the home page. The fielders move between an
 * attacking field and a spread field as the form changes, and the floodlight
 * beams follow the visitor (see {@link useFollowingFloodlights}).
 *
 * It is decoration: hidden from assistive technology, out of the tab order,
 * and it never takes a click. The caption under the card says in words which
 * field is set, for anyone who sees it.
 *
 * @param props.field - Which field to set: `create` attacks, `join` spreads out.
 * @param props.flare - Flares the lights once, when a lobby is created or joined.
 * @param props.home - Where the beams rest when the visitor is idle: the lobby card.
 * @returns The fixed scene.
 */
export function FloodlitGround({
  field,
  flare,
  home,
}: {
  readonly field: LobbyEntryMode;
  readonly flare: boolean;
  readonly home: RefObject<HTMLElement | null>;
}) {
  const scene = useRef<HTMLDivElement>(null);
  useFollowingFloodlights(scene, home);

  return (
    <div ref={scene} aria-hidden="true" {...stylex.props(styles.scene)}>
      <div {...stylex.props(styles.ground)}>
        <div {...stylex.props(styles.pitch)} />
        {FIELDERS.map((spot, index) => {
          const [x, y] = spot[field];
          return (
            <span
              // The eleven never reorder, so the index is a stable key.
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed, never-reordered list
              key={index}
              {...stylex.props(
                styles.fielder,
                spot.lead && styles.fielderLead,
                styles.fielderAt(
                  `translate(calc(${x} * 50cqw - 50%), calc(${y} * 50cqh - 50%))`,
                  `${index * FIELDER_STEP_MS}ms`,
                  `${FIELDER_ENTRY_MS.start + index * FIELDER_ENTRY_MS.step}ms`,
                ),
              )}
            />
          );
        })}
      </div>

      <div data-pool {...stylex.props(styles.pool)}>
        <div {...stylex.props(styles.poolLight, flare && styles.poolFlash)} />
      </div>

      {SIDES.map((side) => (
        <div
          key={side}
          data-rig
          {...stylex.props(
            styles.rig,
            side === "left" ? styles.rigLeft : styles.rigRight,
          )}
        >
          <div {...stylex.props(styles.beam)}>
            <div
              {...stylex.props(
                styles.cone,
                side === "right" && styles.coneRight,
              )}
            />
          </div>
          <div
            {...stylex.props(
              styles.lamp,
              side === "left" ? styles.lampLeft : styles.lampRight,
            )}
          >
            {BULB_ORDER.map((order) => (
              <span
                key={order}
                {...stylex.props(
                  styles.bulb,
                  flare && styles.bulbFlare,
                  styles.bulbAt(
                    flare
                      ? `${order * FLARE_STEP_MS}ms`
                      : `${order * BULB_STEP_MS + LAMP_DELAY_MS[side]}ms`,
                  ),
                )}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
