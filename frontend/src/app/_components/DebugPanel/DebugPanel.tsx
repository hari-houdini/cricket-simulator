"use client";

import * as stylex from "@stylexjs/stylex";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";

import { useGuestSession } from "../../../components/GuestSessionProvider/GuestSessionProvider";
import {
  DEBUG_SCENARIOS,
  runDebugScenario,
} from "../../../services/debug-scenarios/debug-scenarios";
import { visuallyHidden } from "../../../shared/const/visually-hidden.styles";
import {
  advanceDebugClock,
  resetDebugClock,
} from "../../../shared/utils/debug-clock";
import { styles } from "./DebugPanel.styles";

/**
 * A development-only panel that jumps straight to a state of the game. Each
 * button builds a lobby on the mock API through its public calls, with bot
 * owners, locked franchises, a finished auction or a played season, then opens
 * that lobby. It replaces creating and joining a lobby by hand to reach a screen.
 *
 * Open it with the launcher, or with Ctrl+Shift+D. **Reset** reloads the page,
 * which clears the in-memory mock lobbies and the skipped time.
 *
 * @returns The launcher, and the panel when it is open.
 */
export function DebugPanel() {
  const router = useRouter();
  const { api, guestId } = useGuestSession();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [transparency, setTransparency] = useState(100);
  const sliderId = useId();

  useEffect(() => {
    /**
     * Toggles on Ctrl+Shift+D and closes on Escape.
     *
     * @param event - The key press.
     */
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "d") {
        event.preventDefault();
        setOpen((current) => !current);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /**
   * Builds a scenario's state and opens its lobby.
   *
   * @param id - The scenario's id.
   * @param title - Its title, for the status message.
   */
  const jump = async (id: string, title: string) => {
    if (!guestId) {
      return;
    }
    setBusy(id);
    setStatus(`Building “${title}”…`);
    try {
      const path = await runDebugScenario(id, {
        api,
        guestId,
        advance: advanceDebugClock,
      });
      setStatus(`Opened “${title}”.`);
      setOpen(false);
      router.push(path);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not build that state.",
      );
    } finally {
      setBusy(null);
    }
  };

  /**
   * Sets how transparent the frosted glass is. 100% (the default) leaves only the
   * blur, 0% is the full tint. It scales the cards' tint alpha through `--glass-k`
   * on the root, and the token's own fallback of 0 is the 100% default.
   *
   * @param percent - The transparency, 0 to 100.
   */
  const changeTransparency = (percent: number) => {
    setTransparency(percent);
    document.documentElement.style.setProperty(
      "--glass-k",
      String(1 - percent / 100),
    );
  };

  /** Clears the mock lobbies and the skipped time by reloading from the home page. */
  const reset = () => {
    document.documentElement.style.removeProperty("--glass-k");
    setTransparency(100);
    resetDebugClock();
    window.location.assign("/");
  };

  return (
    <div {...stylex.props(styles.dock)}>
      {open ? (
        <section
          id={panelId}
          aria-label="Debug panel"
          {...stylex.props(styles.card)}
        >
          <h2 {...stylex.props(styles.heading)}>Jump to a state</h2>
          <p {...stylex.props(styles.hint)}>
            Builds a mock lobby and opens it. You are “Ravi”. Development only.
          </p>
          <div {...stylex.props(styles.slider)}>
            <label htmlFor={sliderId} {...stylex.props(styles.sliderLabel)}>
              <span>Frosted glass transparency</span>
              <output htmlFor={sliderId} {...stylex.props(styles.sliderValue)}>
                {transparency}%
              </output>
            </label>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={transparency}
              aria-valuetext={`${transparency} percent transparent`}
              onChange={(event) =>
                changeTransparency(Number(event.currentTarget.value))
              }
              {...stylex.props(styles.range)}
            />
            <span {...stylex.props(styles.hint)}>
              100% (the default) leaves only the blur. 0% is the full tint.
            </span>
          </div>
          <ul {...stylex.props(styles.list)}>
            {DEBUG_SCENARIOS.map((scenario) => (
              <li key={scenario.id}>
                <button
                  type="button"
                  disabled={busy !== null || guestId === null}
                  onClick={() => jump(scenario.id, scenario.title)}
                  {...stylex.props(styles.scenario)}
                >
                  <span {...stylex.props(styles.scenarioTitle)}>
                    {scenario.title}
                  </span>
                  <span {...stylex.props(styles.scenarioText)}>
                    {scenario.description}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div {...stylex.props(styles.footer)}>
            <button
              type="button"
              onClick={reset}
              {...stylex.props(styles.small)}
            >
              Reset mock data
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              {...stylex.props(styles.small)}
            >
              Close
            </button>
          </div>
        </section>
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        {...stylex.props(styles.launcher)}
      >
        Debug
      </button>
      <output aria-live="polite" {...stylex.props(visuallyHidden.hidden)}>
        {status}
      </output>
    </div>
  );
}
