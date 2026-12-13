import type { ReactNode } from "react";

/** The props every icon takes. */
type IconProps = { readonly size?: number };

/**
 * Draws one icon on a 24 grid with a 2px round stroke, so the set reads as one family. Icons are
 * decorative: the words beside them carry the meaning, so they are hidden from screen readers.
 *
 * @param props.size - The width and height in pixels.
 * @param props.children - The paths.
 * @returns The icon.
 */
function Icon({
  size = 20,
  children,
}: IconProps & { readonly children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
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

/** A padlock, for a lot the squad rules lock. */
export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

/** A tick, for a finished auction. */
export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}

/** A circle with a bar, for an owner who is out. */
export function OutIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h8" />
    </Icon>
  );
}

/** A wallet, for a purse that cannot cover the next bid. */
export function WalletIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" />
      <path d="M4 7.5V17a2 2 0 0 0 2 2h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5Z" />
      <circle cx="15.5" cy="13.5" r="1" />
    </Icon>
  );
}

/** A list, for the bid log. */
export function LogIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 7h11M8 12h11M8 17h11" />
      <path d="M4 7h.01M4 12h.01M4 17h.01" />
    </Icon>
  );
}

/** A cross, to close a drawer. */
export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  );
}
