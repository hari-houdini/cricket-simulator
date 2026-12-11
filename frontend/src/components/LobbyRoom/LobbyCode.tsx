"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState } from "react";

import { visuallyHidden } from "../../shared/const/visually-hidden.styles";
import { styles } from "./LobbyCode.styles";
import { CheckIcon, CopyIcon, ShareIcon } from "./RoomIcons";

/** How long the copy button reads "Copied" before it resets. */
const COPIED_MS = 2200;

/** The props for {@link LobbyCode}. */
type LobbyCodeProps = {
  /** The lobby's name, used in the shared invite. */
  readonly lobbyName: string;
  /** The lobby code, such as `"QX7R2K"`. */
  readonly code: string;
  /** Says something to screen readers, politely. */
  readonly announce: (message: string) => void;
};

/**
 * Writes text to the clipboard where the browser allows it.
 *
 * @param text - The text to copy.
 * @returns Whether the text was copied.
 */
async function writeClipboard(text: string): Promise<boolean> {
  if (typeof navigator.clipboard?.writeText !== "function") {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * The lobby code on a recessed plate, with a copy button and a share button.
 * Share opens the phone's share sheet where the browser has one, and copies the
 * invite text where it does not. The code is split into letters for screen
 * readers, so it is not read as a word.
 *
 * @param props.lobbyName - The lobby's name.
 * @param props.code - The lobby code.
 * @param props.announce - Announces a result to screen readers.
 * @returns The code block.
 */
export function LobbyCode({ lobbyName, code, announce }: LobbyCodeProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const spoken = code.split("").join(" ");

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    const ok = await writeClipboard(code);
    if (ok) {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
      announce(`Code ${spoken} copied.`);
    } else {
      announce(`Copy did not work here. The code is ${spoken}.`);
    }
  }

  async function share() {
    const invite = `Join “${lobbyName}” on IPL Cricket Simulator with code ${code}.`;
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: lobbyName, text: invite, url });
        announce("Invite shared.");
      } catch {
        // The guest closed the share sheet. Nothing to report.
      }
      return;
    }
    const ok = await writeClipboard(`${invite} ${url}`);
    announce(
      ok
        ? "Sharing is not available here, so the invite was copied instead."
        : "Sharing is not available here.",
    );
  }

  return (
    <div {...stylex.props(styles.block)}>
      <p {...stylex.props(styles.label)}>Lobby code</p>
      <div {...stylex.props(styles.plate)}>
        <span aria-hidden="true" {...stylex.props(styles.code)}>
          {code}
        </span>
        <span {...stylex.props(visuallyHidden.hidden)}>{spoken}</span>
        <span aria-hidden="true" {...stylex.props(styles.sheen)} />
      </div>
      <div {...stylex.props(styles.actions)}>
        <button
          type="button"
          onClick={() => void copy()}
          {...stylex.props(styles.button, copied && styles.copied)}
        >
          {copied ? (
            <span {...stylex.props(styles.tick)}>
              <CheckIcon />
            </span>
          ) : (
            <CopyIcon />
          )}
          {copied ? "Copied" : "Copy code"}
        </button>
        <button
          type="button"
          onClick={() => void share()}
          {...stylex.props(styles.button)}
        >
          <ShareIcon />
          Share invite
        </button>
      </div>
    </div>
  );
}
