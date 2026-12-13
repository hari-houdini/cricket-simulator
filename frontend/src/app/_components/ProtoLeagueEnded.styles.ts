import * as stylex from "@stylexjs/stylex";

import { crossbeam } from "../../shared/const/tokens.stylex";

/** The prototype bar above the league-ended screen. */
export const styles = stylex.create({
  bar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px",
    width: "min(100%, 1040px)",
    marginInline: "auto",
    marginBottom: "8px",
    color: crossbeam.colorChalkMuted,
    fontSize: "0.8125rem",
  },
  check: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    minHeight: "44px",
  },
});
