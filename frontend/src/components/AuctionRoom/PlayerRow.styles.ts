import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

/** A row in a list of players: name and role on the left, a price on the right. */
export const styles = stylex.create({
  list: {
    display: "grid",
    gap: "8px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    gap: "12px",
    alignItems: "center",
    paddingBlock: "10px",
    paddingInline: "12px",
    borderRadius: "12px",
    backgroundColor: crossbeam.colorTurf,
  },
  main: { display: "grid", minWidth: 0 },
  name: {
    color: crossbeam.colorChalk,
    fontWeight: tokens.fontWeightBold,
    overflowWrap: "anywhere",
  },
  detail: {
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
  },
  amount: {
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  empty: {
    margin: 0,
    padding: "12px",
    color: crossbeam.colorChalkMuted,
  },
});
