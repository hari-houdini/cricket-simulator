import * as stylex from "@stylexjs/stylex";

const turn = stylex.create({
  base: {
    flexShrink: 0,
    transitionDuration: "300ms",
    transitionProperty: "transform",
    transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
  },
  open: { transform: "rotate(180deg)" },
});

/**
 * A chevron that turns over when its control is open. Decorative, so it is
 * hidden from screen readers: `aria-expanded` carries the state.
 *
 * @param props.open - Whether the control is open.
 * @returns The icon.
 */
export function Chevron({ open }: { readonly open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      {...stylex.props(turn.base, open && turn.open)}
    >
      <path
        d="M3.5 6l4.5 4.5L12.5 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * A chevron pointing right: the sign that a row opens a drawer. Decorative.
 *
 * @returns The icon.
 */
export function ChevronRight() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      {...stylex.props(turn.base)}
    >
      <path
        d="M6 3.5L10.5 8 6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
