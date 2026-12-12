"use client";

import * as stylex from "@stylexjs/stylex";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { createPortal } from "react-dom";

import { styles } from "./Drawer.styles";

/** What a Tab press can reach inside the drawer. */
const FOCUSABLE = 'button:not([disabled]), [tabindex="0"], summary';

/** The props for {@link Drawer}. */
type DrawerProps = {
  /** The drawer's heading, which also names the dialog. */
  readonly title: string;
  /** The control that opened it, which gets focus back on close. */
  readonly opener: HTMLElement | null;
  /** Closes the drawer. */
  readonly onClose: () => void;
  /** The content, which scrolls under the heading. */
  readonly children: ReactNode;
  /** The label on the close button. Defaults to "Close". */
  readonly closeLabel?: string;
  /** Pinned under the scrolling content, for the actions that finish the task. */
  readonly footer?: ReactNode;
};

/**
 * A modal drawer: it rises from the bottom on a phone and slides in from the
 * right on a wide screen. Mount it only while open. On mount it takes focus
 * (on its heading) and locks the page scroll. Tab stays inside, Escape and the
 * backdrop close it, and on unmount focus returns to the control that opened it.
 * It renders into `document.body`, outside the page's frosted cards, so
 * `position: fixed` always means the viewport.
 *
 * @param props - The title, the opener, the close handler and the content.
 * @returns The backdrop and the dialog, or `null` during server render.
 */
export function Drawer({
  title,
  opener,
  onClose,
  children,
  closeLabel = "Close",
  footer,
}: DrawerProps) {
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
   * Closes on Escape, and keeps Tab inside the dialog.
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
    const active = document.activeElement;
    if (event.shiftKey && (active === titleRef.current || active === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        {...stylex.props(styles.backdrop)}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        {...stylex.props(styles.sheet)}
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
            {...stylex.props(styles.close)}
          >
            {closeLabel}
          </button>
        </div>
        {/* The body scrolls, so it takes a keyboard stop to be scrolled without a mouse. */}
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region */}
        <section tabIndex={0} aria-label={title} {...stylex.props(styles.body)}>
          {children}
        </section>
        {footer ? <div {...stylex.props(styles.foot)}>{footer}</div> : null}
      </div>
    </>,
    document.body,
  );
}
