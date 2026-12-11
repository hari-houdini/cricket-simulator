"use client";

import * as stylex from "@stylexjs/stylex";
import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import type { Lobby } from "../../shared/types/lobby.types";
import { describeApiError } from "../../shared/utils/describe-api-error";
import { LobbyNotFoundError } from "../../shared/utils/game-api.errors";
import { useGuestSession } from "../GuestSessionProvider/GuestSessionProvider";
import { PitchReport } from "../Toast/PitchReport";
import type { PitchReportNotice } from "../Toast/Toast.types";
import { FloodlitGround } from "./FloodlitGround";
import {
  FIELD_COPY,
  FORM_COPY,
  LEAVE_MS,
  OPEN_DELAY_MS,
  UNKNOWN_CODE_ERROR,
} from "./LobbyEntry.const";
import {
  cleanLobbyCode,
  lobbyEntryErrors,
  lobbyEntryFieldError,
  lobbyEntryFieldsByMode,
  lobbyEntryModes,
} from "./LobbyEntry.schema";
import { styles } from "./LobbyEntry.styles";
import type {
  LobbyEntryErrors,
  LobbyEntryFieldName,
  LobbyEntryMode,
  LobbyEntryValues,
} from "./LobbyEntry.types";

/** Where a request stands. `success` holds the form while the lights flare and the lobby opens. */
type Phase = "idle" | "pending" | "success";

/** What to focus once the next render has shown the form. */
type FocusRequest = {
  readonly kind: "field";
  readonly name: LobbyEntryFieldName;
};

/** Whether the visitor has asked for less motion. Read at the moment it matters, never during render. */
function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The warning icon beside an error. Decorative: the words carry the message.
 *
 * @returns The icon.
 */
function ErrorIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="currentColor"
      {...stylex.props(styles.errorIcon)}
    >
      <path d="M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Zm0 8.75a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8ZM8 4.5a.75.75 0 0 0-.75.75v3.5a.75.75 0 0 0 1.5 0v-3.5A.75.75 0 0 0 8 4.5Z" />
    </svg>
  );
}

/**
 * The home page's two ways in: create a lobby, or join one by its code. A rocker
 * switch (a tab list) shows one form at a time, and the floodlit ground behind
 * the card sets a different field for each.
 *
 * Accessibility:
 * - The rocker is a tab list with arrow, Home and End keys. The form that is
 *   leaving is `inert` at once, so only the visible form is reachable.
 * - "Join a lobby" under the create form switches and moves focus to the first
 *   field of the form that opens.
 * - Each error is tied to its field with `aria-describedby`, and a failed
 *   submit moves focus to the first field to fix.
 * - Progress, success and request errors are read from one polite live region.
 *
 * A successful request flares the lights, then opens the lobby. A code no lobby
 * uses is shown on the code field; other failures are shown under the form,
 * and the typed values stay. The submit does nothing until the guest session
 * has an ID, and nothing while a request is out, so a request is never sent
 * twice.
 *
 * Renders as siblings of the page's headline: the fixed scene, the card and
 * the caption, so the page's grid can order them on phones.
 *
 * @param props.lobbyHref - The route prefix the lobby opens under. Defaults to `/lobby`.
 * @returns The scene, the lobby card and the field caption.
 */
export function LobbyEntry({
  lobbyHref = "/lobby",
}: {
  readonly lobbyHref?: string;
}) {
  const router = useRouter();
  const { api, guestId } = useGuestSession();
  const id = useId();

  const [mode, setMode] = useState<LobbyEntryMode>("create");
  const [leaving, setLeaving] = useState<LobbyEntryMode | null>(null);
  const [values, setValues] = useState<
    Record<LobbyEntryMode, LobbyEntryValues>
  >({
    create: {},
    join: {},
  });
  const [errors, setErrors] = useState<LobbyEntryErrors>({});
  const [phase, setPhase] = useState<Phase>("idle");
  const [notice, setNotice] = useState<PitchReportNotice | null>(null);

  const card = useRef<HTMLElement>(null);
  const tabs = useRef<
    Partial<Record<LobbyEntryMode, HTMLButtonElement | null>>
  >({});
  const inputs = useRef<Partial<Record<string, HTMLInputElement | null>>>({});
  const focusRequest = useRef<FocusRequest | null>(null);
  const leaveTimer = useRef(0);
  const openTimer = useRef(0);

  useEffect(
    () => () => {
      window.clearTimeout(leaveTimer.current);
      window.clearTimeout(openTimer.current);
    },
    [],
  );

  // A field can take focus only once the render that shows its form is done.
  useEffect(() => {
    const request = focusRequest.current;
    if (!request) return;
    focusRequest.current = null;
    inputs.current[`${mode}-${request.name}`]?.focus();
  });

  const busy = phase !== "idle" || !guestId;
  const inputKey = (form: LobbyEntryMode, name: LobbyEntryFieldName) =>
    `${form}-${name}`;
  const domId = (part: string) => `${id}-${part}`;

  /**
   * Shows a form. The form being left fades out and is hidden after
   * {@link LEAVE_MS}, or at once under reduced motion; it is inert meanwhile.
   *
   * @param next - The form to show.
   * @param focus - What to focus afterwards: the new tab, or the form's first field.
   */
  function select(next: LobbyEntryMode, focus?: "tab" | "field") {
    const firstField = lobbyEntryFieldsByMode[next][0];
    if (focus === "tab") tabs.current[next]?.focus();
    if (next === mode) {
      if (focus === "field")
        inputs.current[inputKey(next, firstField)]?.focus();
      return;
    }
    if (focus === "field")
      focusRequest.current = { kind: "field", name: firstField };
    window.clearTimeout(leaveTimer.current);
    setMode(next);
    setErrors({});
    setNotice(null);
    if (prefersReducedMotion()) {
      setLeaving(null);
      return;
    }
    setLeaving(mode);
    leaveTimer.current = window.setTimeout(() => setLeaving(null), LEAVE_MS);
  }

  /**
   * Moves along the rocker with the arrow keys, Home and End. Moving selects,
   * as the two halves are cheap to switch between.
   *
   * @param event - The key press on a rocker half.
   */
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = lobbyEntryModes.indexOf(mode);
    const last = lobbyEntryModes.length - 1;
    const keys: Partial<Record<string, number>> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = lobbyEntryModes[target];
    if (next) select(next, "tab");
  }

  /**
   * Stores a field's value under its form. The code is cleaned as it is typed,
   * and a field already marked wrong is checked again, so its error clears as
   * soon as it is fixed.
   *
   * @param form - The form the field belongs to.
   * @param name - The field.
   * @returns The field's change handler.
   */
  const change =
    (form: LobbyEntryMode, name: LobbyEntryFieldName) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const value =
        name === "code"
          ? cleanLobbyCode(event.target.value)
          : event.target.value;
      setValues((current) => ({
        ...current,
        [form]: { ...current[form], [name]: value },
      }));
      if (errors[name]) {
        const message = lobbyEntryFieldError(name, value);
        setErrors((current) => {
          const { [name]: _cleared, ...rest } = current;
          return message ? { ...rest, [name]: message } : rest;
        });
      }
      if (notice?.tone === "error") setNotice(null);
    };

  /**
   * Opens a lobby once the request has returned it: the lights flare, the live
   * region says where the guest is going, then the lobby route loads.
   *
   * @param lobby - The lobby that was created or joined.
   */
  function open(lobby: Lobby) {
    setPhase("success");
    setNotice(
      mode === "create"
        ? {
            tone: "success",
            title: `Lobby “${lobby.name}” is ready`,
            message: "Opening it now.",
          }
        : {
            tone: "success",
            title: `You joined “${lobby.name}”`,
            message: "Opening it now.",
          },
    );
    openTimer.current = window.setTimeout(
      () => router.push(`${lobbyHref}/${lobby.code}`),
      prefersReducedMotion() ? 0 : OPEN_DELAY_MS,
    );
  }

  /**
   * Checks the visible form, then sends it. Invalid fields get their messages
   * and the first takes focus. A request error keeps every typed value.
   *
   * @param event - The form's submit event. The browser's own checks are off, since this checks the values.
   */
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !guestId) return;

    const form = values[mode];
    const found = lobbyEntryErrors(mode, form);
    setErrors(found);
    const firstWrong = lobbyEntryFieldsByMode[mode].find((name) => found[name]);
    if (firstWrong) {
      setNotice(null);
      inputs.current[inputKey(mode, firstWrong)]?.focus();
      return;
    }

    setPhase("pending");
    setNotice({ tone: "info", title: FORM_COPY[mode].pending });
    const displayName = (form.displayName ?? "").trim();
    try {
      const lobby =
        mode === "create"
          ? await api.createLobby({
              name: (form.lobbyName ?? "").trim(),
              guestId,
              displayName,
            })
          : await api.joinLobby({
              code: form.code ?? "",
              guestId,
              displayName,
            });
      open(lobby);
    } catch (caught) {
      setPhase("idle");
      const message = describeApiError(caught);
      setNotice({ tone: "error", title: FORM_COPY[mode].failed, message });
      if (mode === "join" && caught instanceof LobbyNotFoundError) {
        setErrors({ code: UNKNOWN_CODE_ERROR });
        inputs.current[inputKey("join", "code")]?.focus();
      }
    }
  }

  /**
   * Dismisses the pitch report and puts focus back where the guest was working,
   * since the dismiss button leaves the page.
   */
  function dismissNotice() {
    setNotice(null);
    inputs.current[inputKey(mode, lobbyEntryFieldsByMode[mode][0])]?.focus();
  }

  return (
    <>
      <FloodlitGround field={mode} flare={phase === "success"} home={card} />

      <div {...stylex.props(styles.stack)}>
        <section
          ref={card}
          id="lobby"
          tabIndex={-1}
          aria-label="Lobby"
          {...stylex.props(styles.card, styles.focus)}
        >
          <div
            role="tablist"
            aria-label="Create or join a lobby"
            {...stylex.props(styles.rocker)}
          >
            {lobbyEntryModes.map((tabMode) => {
              const selected = tabMode === mode;
              return (
                <button
                  key={tabMode}
                  ref={(el) => {
                    tabs.current[tabMode] = el;
                  }}
                  type="button"
                  role="tab"
                  id={domId(`tab-${tabMode}`)}
                  aria-controls={domId(`panel-${tabMode}`)}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(tabMode)}
                  onKeyDown={onTabKeyDown}
                  {...stylex.props(
                    styles.tab,
                    selected && styles.tabSelected,
                    styles.focus,
                  )}
                >
                  <span
                    aria-hidden="true"
                    {...stylex.props(styles.dot, selected && styles.dotOn)}
                  />
                  {FORM_COPY[tabMode].tab}
                </button>
              );
            })}
          </div>

          <div {...stylex.props(styles.panels)}>
            {lobbyEntryModes.map((panelMode) => {
              const active = panelMode === mode;
              const copy = FORM_COPY[panelMode];
              const other = panelMode === "create" ? "join" : "create";
              const titleId = domId(`title-${panelMode}`);
              return (
                <div
                  key={panelMode}
                  role="tabpanel"
                  id={domId(`panel-${panelMode}`)}
                  aria-labelledby={domId(`tab-${panelMode}`)}
                  hidden={!active && panelMode !== leaving}
                  inert={!active}
                  {...stylex.props(
                    styles.panel,
                    active && styles.panelIn,
                    panelMode === leaving && styles.panelOut,
                  )}
                >
                  <form
                    noValidate
                    aria-labelledby={titleId}
                    onSubmit={(event) => void submit(event)}
                    {...stylex.props(styles.form)}
                  >
                    <div {...stylex.props(styles.formHead)}>
                      <h2 id={titleId} {...stylex.props(styles.title)}>
                        {copy.title}
                      </h2>
                      <p {...stylex.props(styles.note)}>
                        Both fields are required.
                      </p>
                    </div>

                    {lobbyEntryFieldsByMode[panelMode].map((name) => {
                      const field: (typeof FIELD_COPY)[LobbyEntryFieldName] =
                        FIELD_COPY[name];
                      const inputId = domId(`${panelMode}-${name}`);
                      const hintId = `${inputId}-hint`;
                      const errorId = `${inputId}-error`;
                      const error = active ? errors[name] : undefined;
                      const describedBy = [
                        "hint" in field ? hintId : null,
                        error ? errorId : null,
                      ]
                        .filter(Boolean)
                        .join(" ");
                      return (
                        <div key={name} {...stylex.props(styles.field)}>
                          <label
                            htmlFor={inputId}
                            {...stylex.props(styles.label)}
                          >
                            {field.label}
                          </label>
                          <input
                            ref={(el) => {
                              inputs.current[inputKey(panelMode, name)] = el;
                            }}
                            id={inputId}
                            name={name}
                            type="text"
                            required
                            maxLength={field.maxLength}
                            autoComplete={field.autoComplete}
                            placeholder={field.placeholder}
                            value={values[panelMode][name] ?? ""}
                            onChange={change(panelMode, name)}
                            aria-invalid={error ? true : undefined}
                            aria-describedby={describedBy || undefined}
                            {...(name === "code"
                              ? {
                                  autoCapitalize: "characters",
                                  spellCheck: false,
                                }
                              : {})}
                            {...stylex.props(
                              styles.input,
                              name === "code" && styles.inputCode,
                              error ? styles.inputInvalid : null,
                              styles.focus,
                            )}
                          />
                          {"hint" in field ? (
                            <p id={hintId} {...stylex.props(styles.hint)}>
                              {field.hint}
                            </p>
                          ) : null}
                          {error ? (
                            <p id={errorId} {...stylex.props(styles.error)}>
                              <ErrorIcon />
                              {error}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}

                    <button
                      type="submit"
                      aria-disabled={busy || undefined}
                      {...stylex.props(
                        styles.submit,
                        busy && styles.submitBusy,
                        styles.focus,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        {...stylex.props(
                          styles.sheen,
                          phase === "pending" && styles.sheenRunning,
                        )}
                      />
                      <span {...stylex.props(styles.submitLabel)}>
                        {active && phase === "pending"
                          ? copy.pending
                          : copy.submit}
                      </span>
                    </button>

                    <p {...stylex.props(styles.switchLine)}>
                      {copy.prompt}{" "}
                      <button
                        type="button"
                        onClick={() => select(other, "field")}
                        {...stylex.props(styles.textButton, styles.focus)}
                      >
                        {copy.switchLabel}
                      </button>
                    </p>
                  </form>
                </div>
              );
            })}
          </div>
        </section>

        <PitchReport
          notice={notice}
          onDismiss={phase === "idle" ? dismissNotice : undefined}
        />
      </div>

      {/* Says in words which field the ground shows. Hidden from screen readers,
          since the ground itself is decoration. */}
      <p aria-hidden="true" {...stylex.props(styles.caption)}>
        <span {...stylex.props(styles.captionDot)} />
        <span {...stylex.props(styles.captionNames)}>
          {lobbyEntryModes.map((captionMode) => (
            <span
              key={captionMode}
              {...stylex.props(
                styles.captionName,
                captionMode !== mode && styles.captionNameOff,
              )}
            >
              {FORM_COPY[captionMode].caption}
            </span>
          ))}
        </span>
      </p>
    </>
  );
}
