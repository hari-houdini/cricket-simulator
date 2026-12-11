import type { ReactNode } from "react";

/** The props every room icon takes. */
type IconProps = {
  /** The icon's size in px. Defaults to 18. */
  readonly size?: number;
};

/**
 * Wraps an icon's paths in a decorative SVG. The icons sit beside words that
 * say the same thing, so they are hidden from screen readers.
 *
 * @param props.size - The icon's size in px.
 * @param props.children - The SVG paths.
 * @returns The SVG.
 */
function Icon({ size = 18, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/**
 * A crown, the admin's mark.
 *
 * @param props.size - The icon's size in px.
 * @returns The icon.
 */
export function CrownIcon({ size }: IconProps) {
  return (
    <Icon {...(size === undefined ? {} : { size })}>
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z" />
    </Icon>
  );
}

/**
 * A padlock, shown wherever a franchise is locked.
 *
 * @param props.size - The icon's size in px.
 * @returns The icon.
 */
export function LockIcon({ size }: IconProps) {
  return (
    <Icon {...(size === undefined ? {} : { size })}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

/**
 * Two sheets, the copy button's icon.
 *
 * @param props.size - The icon's size in px.
 * @returns The icon.
 */
export function CopyIcon({ size }: IconProps) {
  return (
    <Icon {...(size === undefined ? {} : { size })}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </Icon>
  );
}

/**
 * A tick, shown after the code is copied.
 *
 * @param props.size - The icon's size in px.
 * @returns The icon.
 */
export function CheckIcon({ size }: IconProps) {
  return (
    <Icon {...(size === undefined ? {} : { size })}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
  );
}

/**
 * An arrow leaving a tray, the share button's icon.
 *
 * @param props.size - The icon's size in px.
 * @returns The icon.
 */
export function ShareIcon({ size }: IconProps) {
  return (
    <Icon {...(size === undefined ? {} : { size })}>
      <path d="M12 15V4M8 8l4-4 4 4" />
      <path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" />
    </Icon>
  );
}
