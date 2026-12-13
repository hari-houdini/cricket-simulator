"use client";

import * as stylex from "@stylexjs/stylex";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { base } from "../../shared/const/stage-base.styles";
import { styles } from "./StageDrawer.styles";
import { CloseIcon } from "./StageIcons";

/** What a Tab press can reach inside the drawer. */
const FOCUSABLE = 'button:not([disabled]), [tabindex="0"], a[href]';

/** The props for {@link StageDrawer}. */
type StageDrawerProps = {
  /** The heading, which also names the dialog. */
  readonly title: string;
  /** The control that opened it, which gets focus back on close. */
  readonly opener: HTMLElement | null;
  /** Closes the drawer. */
  readonly onClose: () => void;
  /** The class that carries the variation's theme, since a portal leaves the page's. */
  readonly themeClass?: string | undefined;
  /** The page's font variables, which a portal does not inherit. */
  readonly fonts: CSSProperties;
  /** The content. */
  readonly children: ReactNode;
};

/**
 * A modal drawer in glass: it rises from the bottom on a phone and slides in from the right from
 * 768px up. Mount it only while open. It takes focus on its heading and locks page scroll; Tab
 * stays inside, Escape and the backdrop close it, and focus returns to the opener on unmount.
 * It renders into `document.body`, so it carries the variation's theme class itself.
 *
 * @param props - The title, the opener, the close handler, the theme class and the content.
 * @returns The backdrop and dialog, or `null` during server render.
 */
export function StageDrawer({
  title,
  opener,
  onClose,
  themeClass,
  fonts,
  children,
}: StageDrawerProps) {
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      opener?.focus();
    };
  }, [opener]);

  /**
   * Closes on Escape and keeps Tab inside the dialog.
   *
   * @param event - The key press.
   */
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !sheetRef.current) {
      return;
    }
    const items = Array.from(
      sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    );
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) {
      return;
    }
    const current = document.activeElement;
    if (event.shiftKey && (current === titleRef.current || current === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (typeof document === "undefined") {
    return null;
  }

  const backdrop = stylex.props(styles.backdrop);
  const sheet = stylex.props(styles.sheet);
  return createPortal(
    <div className={themeClass} style={fonts}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        {...backdrop}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        {...sheet}
      >
        <span aria-hidden="true" {...stylex.props(styles.grip)} />
        <div {...stylex.props(styles.head)}>
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={-1}
            {...stylex.props(styles.title)}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            {...stylex.props(base.press, base.ring, styles.close)}
          >
            <CloseIcon size={18} />
            Close
          </button>
        </div>
        {/* The body scrolls, so it takes a keyboard stop to be scrolled without a mouse. */}
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region
          tabIndex={0}
          aria-label={title}
          {...stylex.props(base.ring, styles.body)}
        >
          {children}
        </section>
      </div>
    </div>,
    document.body,
  );
}
