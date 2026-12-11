import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

/** The summary block above an owner's squad inside the drawer. */
export const styles = stylex.create({
  listHeading: {
    margin: 0,
    marginBlock: "18px 8px",
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightBold,
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "8px",
    margin: 0,
    marginBottom: "14px",
  },
  cell: {
    minWidth: 0,
    margin: 0,
    paddingBlock: "10px",
    paddingInline: "12px",
    borderRadius: "12px",
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowTileInset,
  },
  key: { color: crossbeam.colorChalkMuted, fontSize: "0.75rem" },
  value: {
    margin: 0,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontDisplay,
    fontVariantNumeric: "tabular-nums",
    fontWeight: 800,
    overflowWrap: "anywhere",
  },
  status: {
    margin: 0,
    marginBottom: "12px",
    color: crossbeam.colorChalkMuted,
    fontWeight: tokens.fontWeightMedium,
  },
  loading: { margin: 0, padding: "12px", color: crossbeam.colorChalkMuted },
});
