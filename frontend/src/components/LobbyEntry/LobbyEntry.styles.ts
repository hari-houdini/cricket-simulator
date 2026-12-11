import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const cardIn = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(28px) scale(0.98)" },
});

const panelIn = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(12px)" },
});

const panelOut = stylex.keyframes({
  to: { opacity: 0, transform: "translateY(-8px)" },
});

const sheen = stylex.keyframes({
  to: { transform: "translateX(120%)" },
});

/**
 * The lobby entry: the frosted card with its rocker switch and two forms, and
 * the field caption under it. Raised parts are soft neumorphic shapes; the
 * card is frosted glass over the floodlit ground.
 */
export const styles = stylex.create({
  /** A lime ring, shown for keyboard focus only. */
  focus: {
    outlineColor: crossbeam.colorLime,
    outlineOffset: "3px",
    outlineStyle: {
      default: "none",
      ":focus-visible": "solid",
    },
    outlineWidth: tokens.widthFocusRing,
  },
  card: {
    position: "relative",
    zIndex: 2,
    boxSizing: "border-box",
    display: "grid",
    gap: {
      default: tokens.spaceLg,
      "@media (max-width: 767px)": "18px",
    },
    width: `min(100%, ${crossbeam.widthCard})`,
    padding: crossbeam.spaceCard,
    borderRadius: {
      default: crossbeam.radiusCard,
      "@media (max-width: 767px)": crossbeam.radiusCardSmall,
    },
    borderWidth: tokens.borderWidthHairline,
    borderStyle: "solid",
    borderColor: crossbeam.colorCardEdge,
    backgroundImage: crossbeam.gradientCard,
    boxShadow: crossbeam.shadowCard,
    WebkitBackdropFilter: crossbeam.filterGlass,
    backdropFilter: crossbeam.filterGlass,
    animationName: {
      default: cardIn,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: crossbeam.durationCard,
    animationTimingFunction: tokens.easingOut,
    animationDelay: "500ms",
    animationFillMode: "backwards",
  },
  /** The rocker switch: two halves in a well, and the chosen half presses in. */
  rocker: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "6px",
    padding: "6px",
    borderRadius: crossbeam.radiusRocker,
    backgroundColor: crossbeam.colorRockerWell,
    boxShadow: crossbeam.shadowRockerWell,
  },
  tab: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.6rem",
    minHeight: crossbeam.heightTab,
    borderWidth: 0,
    borderRadius: crossbeam.radiusRockerHalf,
    backgroundImage: crossbeam.gradientRocker,
    color: {
      default: crossbeam.colorChalkMuted,
      "@media (hover: hover)": {
        default: crossbeam.colorChalkMuted,
        ":hover": crossbeam.colorChalk,
      },
    },
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeTab,
    fontWeight: tokens.fontWeightSemibold,
    boxShadow: crossbeam.shadowRockerRaised,
    cursor: "pointer",
    transitionProperty: "box-shadow, background-color, color, transform",
    transitionDuration: {
      default: tokens.durationDefault,
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionTimingFunction: tokens.easingInOut,
  },
  tabSelected: {
    backgroundImage: "none",
    backgroundColor: crossbeam.colorRockerPressed,
    color: crossbeam.colorChalk,
    fontWeight: tokens.fontWeightBold,
    boxShadow: crossbeam.shadowRockerPressed,
    transform: "translateY(1px)",
  },
  /** The dot on each half. It lights lime on the chosen half, so the choice is not shown by shade alone. */
  dot: {
    width: crossbeam.sizeDot,
    height: crossbeam.sizeDot,
    flexShrink: 0,
    borderRadius: "50%",
    backgroundColor: crossbeam.colorDotOff,
    boxShadow: crossbeam.shadowDot,
    transitionProperty: "background-color",
    transitionDuration: tokens.durationDefault,
  },
  dotOn: {
    backgroundColor: crossbeam.colorLime,
    boxShadow: "none",
  },
  /** Both panels share one grid cell, so switching never moves the card. */
  panels: {
    display: "grid",
  },
  panel: {
    gridArea: "1 / 1",
    minWidth: 0,
  },
  panelIn: {
    animationName: {
      default: panelIn,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: crossbeam.durationPanelIn,
    animationTimingFunction: tokens.easingOut,
    animationDelay: "120ms",
    animationFillMode: "backwards",
  },
  panelOut: {
    pointerEvents: "none",
    animationName: panelOut,
    animationDuration: crossbeam.durationPanelOut,
    animationTimingFunction: tokens.easingInOut,
    animationFillMode: "forwards",
  },
  form: {
    display: "grid",
    gap: {
      default: "1.2rem",
      "@media (max-width: 767px)": "0.95rem",
    },
  },
  formHead: {
    display: "grid",
    gap: "0.2rem",
  },
  title: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: {
      default: crossbeam.fontSizeFormTitle,
      "@media (max-width: 767px)": crossbeam.fontSizeFormTitleSmall,
    },
    fontWeight: tokens.fontWeightBold,
    letterSpacing: "-0.01em",
    lineHeight: tokens.lineHeightTight,
  },
  note: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
  },
  field: {
    display: "grid",
    gap: "0.4rem",
  },
  label: {
    fontSize: crossbeam.fontSizeLabel,
    fontWeight: tokens.fontWeightSemibold,
    letterSpacing: "0.01em",
  },
  input: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: {
      default: crossbeam.heightInput,
      "@media (max-width: 767px)": "48px",
    },
    paddingInline: tokens.spaceMd,
    borderRadius: crossbeam.radiusControl,
    borderWidth: tokens.borderWidthHairline,
    borderStyle: "solid",
    borderColor: crossbeam.colorInputEdge,
    backgroundColor: crossbeam.colorInput,
    boxShadow: crossbeam.shadowInput,
    color: crossbeam.colorChalk,
    fontFamily: crossbeam.fontText,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightMedium,
    transitionProperty: "border-color",
    transitionDuration: tokens.durationDefault,
    transitionTimingFunction: tokens.easingInOut,
    "::placeholder": {
      color: crossbeam.colorChalkFaint,
      opacity: 1,
    },
  },
  /** The code reads as a code: display face, spaced out, in capitals. */
  inputCode: {
    fontFamily: crossbeam.fontDisplay,
    fontSize: crossbeam.fontSizeCode,
    fontWeight: tokens.fontWeightBold,
    letterSpacing: crossbeam.trackingCode,
    textTransform: "uppercase",
  },
  inputInvalid: {
    borderColor: crossbeam.colorError,
  },
  hint: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
  },
  error: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.45rem",
    margin: 0,
    color: crossbeam.colorError,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightMedium,
  },
  errorIcon: {
    flexShrink: 0,
    width: "1rem",
    height: "1rem",
    marginTop: "0.1rem",
  },
  submit: {
    position: "relative",
    overflow: "hidden",
    minHeight: {
      default: crossbeam.heightSubmit,
      "@media (max-width: 767px)": "52px",
    },
    borderWidth: 0,
    borderRadius: crossbeam.radiusControl,
    backgroundImage: crossbeam.gradientSubmit,
    color: crossbeam.colorLimeInk,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "1rem",
    fontWeight: tokens.fontWeightBold,
    boxShadow: {
      default: crossbeam.shadowSubmit,
      ":active": crossbeam.shadowSubmitPressed,
    },
    cursor: "pointer",
    transform: {
      default: "none",
      "@media (hover: hover)": {
        default: "none",
        ":hover": "translateY(-2px)",
      },
      ":active": "translateY(1px) scale(0.99)",
    },
    transitionProperty: "transform, box-shadow",
    transitionDuration: {
      default: tokens.durationDefault,
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionTimingFunction: tokens.easingOut,
  },
  /** While a request is out the button stays focusable but does nothing, and shows progress. */
  submitBusy: {
    cursor: "progress",
  },
  /** A band of light that crosses the button while a request is out. */
  sheen: {
    position: "absolute",
    inset: 0,
    backgroundImage: crossbeam.gradientSheen,
    transform: "translateX(-120%)",
    pointerEvents: "none",
  },
  sheenRunning: {
    animationName: {
      default: sheen,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "1100ms",
    animationTimingFunction: tokens.easingInOut,
    animationIterationCount: "infinite",
  },
  submitLabel: {
    position: "relative",
  },
  switchLine: {
    margin: 0,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeLabel,
    textAlign: "center",
  },
  /** "Join a lobby" in the prompt line: a text link that is really a button. */
  textButton: {
    paddingBlock: tokens.spaceSm,
    paddingInline: "2px",
    marginBlock: `calc(-1 * ${tokens.spaceSm})`,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: {
      default: crossbeam.colorChalk,
      "@media (hover: hover)": {
        default: crossbeam.colorChalk,
        ":hover": crossbeam.colorLime,
      },
    },
    fontFamily: crossbeam.fontText,
    fontSize: "inherit",
    fontWeight: tokens.fontWeightSemibold,
    textDecorationLine: "underline",
    textDecorationColor: crossbeam.colorLime,
    textDecorationThickness: "2px",
    textUnderlineOffset: "0.3em",
    cursor: "pointer",
    transitionProperty: "color",
    transitionDuration: tokens.durationDefault,
  },
  /**
   * The card and the pitch report under it. The card is raised above the tray,
   * which slides out from beneath it.
   */
  stack: {
    display: "grid",
    justifyItems: "stretch",
    width: `min(100%, ${crossbeam.widthCard})`,
    alignContent: "start",
  },
  /** The field caption under the card. It sits on its own dark pill, so a passing beam never costs it contrast. */
  caption: {
    position: "relative",
    zIndex: 1,
    order: {
      default: 0,
      "@media (max-width: 767px)": 4,
    },
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.6rem",
    margin: 0,
    paddingBlock: "0.45rem",
    paddingInline: "0.9rem",
    borderRadius: tokens.radiusPill,
    backgroundColor: crossbeam.colorCaption,
    color: crossbeam.colorChalkMuted,
    fontSize: crossbeam.fontSizeHint,
    fontWeight: tokens.fontWeightMedium,
  },
  captionDot: {
    width: crossbeam.sizeDot,
    height: crossbeam.sizeDot,
    borderRadius: "50%",
    backgroundColor: crossbeam.colorLime,
  },
  /** Both captions share a cell and cross-fade, so the pill never jumps width mid-fade. */
  captionNames: {
    display: "grid",
  },
  captionName: {
    gridArea: "1 / 1",
    transitionProperty: "opacity",
    transitionDuration: {
      default: "500ms",
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionTimingFunction: tokens.easingInOut,
  },
  captionNameOff: {
    opacity: 0,
  },
});
