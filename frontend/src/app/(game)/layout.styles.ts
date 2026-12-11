import * as stylex from "@stylexjs/stylex";

import { tokens } from "../../shared/const/tokens.stylex";

/**
 * The stadium shell that the lobby screens sit inside: the skip link, header,
 * primary navigation, main landmark and footer. The home page has its own
 * Crossbeam shell.
 */
export const styles = stylex.create({
  /** Carries the stadium fonts and fills the page below the body. */
  shell: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    fontFamily: tokens.fontSans,
  },
  /**
   * Off-screen until it receives keyboard focus, then slides into view. Using
   * `transform` keeps the motion to a property the animation rules allow. Users
   * who ask for reduced motion get an instant jump.
   */
  skipLink: {
    position: "absolute",
    left: tokens.spaceMd,
    top: tokens.spaceMd,
    padding: `${tokens.spaceSm} ${tokens.spaceMd}`,
    borderRadius: tokens.radiusSm,
    backgroundColor: tokens.colorGoldPrimary,
    color: tokens.colorBase,
    fontWeight: tokens.fontWeightSemibold,
    transform: {
      default: "translateY(-200%)",
      ":focus-visible": "translateY(0)",
    },
    transitionProperty: "transform",
    transitionDuration: {
      default: tokens.durationMicro,
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionTimingFunction: tokens.easingOut,
    zIndex: 1,
  },
  header: {
    alignItems: "center",
    borderBottomColor: tokens.colorMid,
    borderBottomStyle: "solid",
    borderBottomWidth: tokens.borderWidthHairline,
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spaceSm,
    justifyContent: "space-between",
    padding: tokens.spaceMd,
  },
  brand: {
    color: tokens.colorText,
    fontFamily: tokens.fontSerif,
    fontSize: tokens.fontSizeBrand,
    fontWeight: tokens.fontWeightBold,
    textDecoration: "none",
  },
  navList: {
    display: "flex",
    gap: tokens.spaceMd,
    listStyleType: "none",
    margin: 0,
    padding: 0,
  },
  navLink: {
    color: tokens.colorText,
    textDecoration: "none",
    paddingBlock: tokens.spaceXs,
  },
  brandLink: {
    color: tokens.colorText,
    textDecoration: "none",
  },
  /**
   * Closing landmark under `<main>`. A hairline rule separates it from the
   * page, and the disclaimer is centred in the body text colour and size.
   */
  footer: {
    borderTopColor: tokens.colorMid,
    borderTopStyle: "solid",
    borderTopWidth: tokens.borderWidthHairline,
    fontSize: tokens.fontSizeSmall,
    padding: tokens.spaceMd,
    textAlign: "center",
  },
  /**
   * The page column. Its children are stacked with one gap at every width, so
   * each step's sections keep the same rhythm.
   */
  main: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spaceXl,
    flex: 1,
    width: "100%",
    maxWidth: tokens.widthShell,
    marginInline: "auto",
    paddingInline: tokens.spaceMd,
    paddingBlock: tokens.spaceXl,
    boxSizing: "border-box",
  },
});
