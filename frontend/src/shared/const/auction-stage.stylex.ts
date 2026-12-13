import * as stylex from "@stylexjs/stylex";

/**
 * The design tokens for the auction page variations: a dark ground, two surfaces that read as
 * soft plastic (neumorphism: a light edge and a dark edge cast from opposite corners), and a
 * frosted glass layer for what floats above them. They are separate from the app's tokens on
 * purpose, so a chosen variation can be folded into the system later.
 *
 * Team colour is not a token: each element that wears one sets `--team` and `--team-rgb` inline
 * (see `teamStyle`), and the rules below read them.
 */
export const stage = stylex.defineVars({
  ground: "#0d1118",
  surface: "#141a25",
  surfaceUp: "#192030",
  ink: "#eef2f8",
  /** 8.9:1 on {@link stage.surface}. */
  inkMuted: "#aab4c6",
  /** Ink that sits on a team colour. 9:1 or better on every franchise accent. */
  inkOnTeam: "#0a0d13",
  line: "rgba(255, 255, 255, 0.09)",
  raised:
    "9px 9px 20px rgba(0, 0, 0, 0.55), -7px -7px 16px rgba(255, 255, 255, 0.035), inset 1px 1px 0 rgba(255, 255, 255, 0.05)",
  raisedSm:
    "5px 5px 11px rgba(0, 0, 0, 0.5), -4px -4px 9px rgba(255, 255, 255, 0.03), inset 1px 1px 0 rgba(255, 255, 255, 0.04)",
  inset:
    "inset 6px 6px 12px rgba(0, 0, 0, 0.62), inset -5px -5px 11px rgba(255, 255, 255, 0.035)",
  glassFill:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.085), rgba(255, 255, 255, 0.025))",
  glassEdge: "rgba(255, 255, 255, 0.13)",
  glassBlur: "blur(18px) saturate(150%)",
  glassShadow: "0 18px 40px rgba(0, 0, 0, 0.45)",
  radiusLg: "32px",
  radiusMd: "24px",
  radiusSm: "14px",
  good: "#86e8ae",
  warn: "#ffc978",
  bad: "#ff9189",
  easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
});
