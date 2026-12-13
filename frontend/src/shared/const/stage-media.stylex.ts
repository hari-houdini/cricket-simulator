import * as stylex from "@stylexjs/stylex";

/**
 * The conditions the variations respond to. They are constants in a `.stylex.ts` file because
 * StyleX can only read a shared condition from there.
 */
export const media = stylex.defineConsts({
  /** From here the drawer is a side panel and the layouts open into columns. */
  wide: "@media (min-width: 768px)",
  /** Where five owner tiles fit across. */
  spread: "@media (min-width: 960px)",
  /** Motion is off for anyone who asks for less. */
  still: "@media (prefers-reduced-motion: reduce)",
  /** Hover only where a pointer can hover, so a tap never leaves a control looking pressed. */
  hover: "@media (hover: hover) and (pointer: fine)",
});
