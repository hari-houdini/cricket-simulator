import * as stylex from "@stylexjs/stylex";

import { tokens } from "../../shared/const/tokens.stylex";

/**
 * StyleX rules for {@link ProtoLobby}. The lobby's own sections stack in journey
 * order with one gap at every width. The owner roster is the only place the
 * layout changes shape.
 */
export const styles = stylex.create({
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spaceXl,
  },
  /** Room at the end of the page so the floating rules button never covers the last line. */
  fabSpace: { height: "72px" },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spaceMd,
  },
  /** The XI screen keeps to the same 1024px column as the auction and the lobby. */
  sectionXi: { width: "100%", maxWidth: "1024px", marginInline: "auto" },
  sectionTitle: {
    margin: 0,
    fontFamily: tokens.fontSerif,
    fontSize: tokens.fontSizeSection,
    fontWeight: tokens.fontWeightBold,
    lineHeight: tokens.lineHeightTight,
  },
  note: {
    margin: 0,
    fontSize: tokens.fontSizeSmall,
    color: tokens.colorChalkMuted,
  },
  roster: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spaceSm,
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  rosterItem: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spaceSm,
    minHeight: tokens.sizeTouch,
    paddingInline: tokens.spaceMd,
    borderRadius: tokens.radiusPill,
    backgroundColor: tokens.colorBase,
    fontSize: tokens.fontSizeSmall,
  },
  rosterCode: {
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorGoldPrimary,
  },
  /** The start panel is a checklist: each owner with a franchise is a tick, and the action waits for all of them. */
  start: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spaceMd,
    padding: tokens.spaceLg,
    backgroundColor: tokens.colorMid,
    borderRadius: tokens.radiusLg,
  },
  joinPanel: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spaceMd,
    padding: tokens.spaceLg,
    backgroundColor: tokens.colorMid,
    borderRadius: tokens.radiusLg,
    maxWidth: tokens.widthNarrow,
  },
  loading: {
    margin: 0,
  },
  link: {
    color: tokens.colorGoldPrimary,
    minHeight: tokens.sizeTouch,
    display: "inline-flex",
    alignItems: "center",
  },
});
