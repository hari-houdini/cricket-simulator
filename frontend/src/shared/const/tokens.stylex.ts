import * as stylex from "@stylexjs/stylex";

/**
 * Design tokens for the app's dark "pitch at night" theme, as StyleX variables.
 *
 * The palette is the stadium-at-night prototype, which replaced the navy and gold
 * palette of `docs/ui/design-system.md`. Every colour in the app comes from this
 * file. Each text colour is contrast-checked against the surface it sits on at
 * WCAG 2.2 AA (4.5:1 for body text, 3:1 for large text and UI components); the
 * ratios are in the comment beside each value.
 *
 * Components reference these variables and never hard-code a color, spacing,
 * radius, shadow, or duration. `defineVars` emits CSS custom properties on
 * `:root`, so the same tokens are also reachable from plain CSS.
 */
export const tokens = stylex.defineVars({
  /** Turf night, the page and card surface. Chalk text is 15.0:1 on it. */
  colorMid: "#0b2116",
  /** Turf deep, the raised surface. Chalk text is 13.2:1 on it. */
  colorBase: "#0f2d1e",
  /** The deepest green, used for neumorphic shadows and depth. */
  colorShadow: "#050f0a",
  /** Ochre, the accent for CTAs, highlights and focus rings. 7.8:1 on turf night. Primary buttons put ink on it. */
  colorGoldPrimary: "#e8a33d",
  /** A lighter ochre for hover states and secondary highlights. */
  colorGoldSecondary: "#f0b55a",
  /** Chalk, body text. 15.0:1 on turf night. */
  colorText: "#f4f1e8",
  /** Secondary text. 10.3:1 on turf night. */
  colorChalkMuted: "#c5cdbf",
  /** Lime, available and success. 10.4:1 on turf night. */
  colorStatusSuccess: "#9fdc6a",
  /** Amber, warnings and the connection banner. 8.4:1 on turf night and 7.3:1 on turf deep. */
  colorStatusWarning: "#f2a65a",
  /**
   * The red ball, unavailable or sold. 6.1:1 on turf night and 5.3:1 on turf
   * deep, so it works for text too.
   */
  colorStatusError: "#ff6b66",

  /** The page's fallback fill behind the stadium background. */
  colorBackdropBase: "#0b2116",
  /** A warm floodlight glow, drifting in the background. Decorative, so no text sits on it. */
  colorFloodlight: "rgba(232, 163, 61, 0.22)",
  /** A cool chalk glow for the second floodlight. Decorative. */
  colorChalkGlow: "rgba(244, 241, 232, 0.10)",
  /** A faint light band across the pitch stripes. Decorative. */
  colorStripeLight: "rgba(244, 241, 232, 0.035)",
  /** The darker band between the stripes. Decorative. */
  colorStripeDark: "rgba(0, 0, 0, 0.22)",

  /** 4px, micro-spacing. */
  spaceXs: "4px",
  /** 8px, tight gaps. */
  spaceSm: "8px",
  /** 16px, the base unit. */
  spaceMd: "16px",
  /** 24px, section spacing. */
  spaceLg: "24px",
  /** 32px, major spacing. */
  spaceXl: "32px",
  /** 48px, screen-level spacing. */
  space2xl: "48px",
  /**
   * 12px vertical padding for inputs (§Forms). Not on the spacing scale, but the
   * design system specifies it for input height and touch comfort.
   */
  spaceInput: "12px",

  /** 8px radius for buttons and inputs. */
  radiusSm: "8px",
  /** 12px radius for cards and modals. */
  radiusMd: "12px",
  /** Fully rounded ends for pill-shaped controls such as the tab bar. */
  radiusPill: "99px",
  /** 12px inset between the tab bar's edge and its tabs, the bar's padding. */
  spaceTabInset: "12px",
  /** 54px tab height. Above the 44px touch-target minimum on every width. */
  heightTab: "54px",

  /** Raised neumorphic shadow for buttons and cards. */
  shadowRaised:
    "0 8px 16px rgba(0,8,20,0.2), inset 0 2px 4px rgba(255,255,255,0.1)",
  /** Deeper raised shadow on hover, per §6 "shadow deepens slightly". */
  shadowRaisedHover:
    "0 12px 24px rgba(0,8,20,0.28), inset 0 2px 4px rgba(255,255,255,0.1)",
  /** Focused input: inset shadow plus a faint gold glow (§Forms). */
  shadowInputFocus:
    "0 4px 8px rgba(0,8,20,0.2), inset 0 2px 4px rgba(0,0,0,0.15), 0 0 4px rgba(255,195,0,0.3)",
  /** Ochre-and-turf sphere, the app icon from §Branding, as a background gradient. */
  gradientSphere:
    "radial-gradient(circle at 32% 28%, #f0b55a 0%, #e8a33d 36%, #0f2d1e 80%, #0b2116 100%)",
  /** Pressed neumorphic shadow for active buttons and focused inputs. */
  shadowPressed:
    "inset 0 4px 8px rgba(0,8,20,0.2), inset 0 -2px 4px rgba(255,255,255,0.1)",
  /** Lightweight shadow for secondary elements. */
  shadowSubtle: "0 4px 12px rgba(0,8,20,0.15)",

  /**
   * Default for hover, focus, and color changes on interactive elements. This is
   * a general rule added on top of §7, which keeps its own named durations.
   */
  durationDefault: "300ms",
  /** Micro interactions such as button press. */
  durationMicro: "150ms",
  /** Card expand, collapse, and swap. */
  durationCard: "300ms",
  /** Screen transitions. */
  durationPage: "400ms",
  /** Match reveal and score animation. */
  durationReveal: "1200ms",
  /** One left-to-right pass of the skeleton shimmer, looped. */
  durationShimmer: "1500ms",
  /** Light sheen that sweeps across skeleton placeholders. */
  colorShimmer: "rgba(244, 241, 232, 0.08)",
  /** Ease-out curve, used for entrances and presses. */
  easingOut: "cubic-bezier(0.16, 1, 0.3, 1)",
  /** Ease-in-out curve, used for expansions and swaps. */
  easingInOut: "cubic-bezier(0.4, 0, 0.2, 1)",

  /** Heading font. Loaded by `next/font/google` in the root layout. */
  fontSerif: "var(--font-bodoni-moda), serif",
  /** Body font. Loaded by `next/font/google` in the root layout. */
  fontSans: "var(--font-dm-sans), sans-serif",
  /** Wordmark size in the app header. */
  fontSizeBrand: "1.25rem",
  /** Page heading size. */
  fontSizeHeading: "2rem",
  /** Small text, such as the footer disclaimer. */
  fontSizeSmall: "14px",
  /**
   * Tab label size below 768px. At 1.25rem, "Development" overflows a third of a
   * 320px tab bar, so phones use the smaller size.
   */
  fontSizeTab: "1rem",
  /** Tab label size from 768px up, the tablet breakpoint in `ARCHITECTURE.md`. */
  fontSizeTabWide: "1.25rem",
  /** 12px, the uppercase eyebrow label above a heading on the broadcast frame. */
  fontSizeEyebrow: "0.75rem",
  /** Display size for a step's title on the broadcast frame: a fluid 40px to 64px. */
  fontSizeDisplay: "clamp(2.5rem, 1.6rem + 3.6vw, 4rem)",
  /** Letter spacing for an uppercase eyebrow label. */
  trackingEyebrow: "0.16em",
  /** 8px, the live dot on the broadcast bar. */
  sizeDot: "8px",
  /** The narrowest a franchise card may be before it wraps to the next column. */
  widthCard: "14rem",
  /** 12px, the gap between cards in a grid. */
  spaceGrid: "12px",
  /** 4px, a team-colour stripe on a card's edge. */
  widthStripe: "4px",
  /** 24px card title, design system Heading 2. */
  fontSizeTitle: "1.5rem",
  /** 20px lead line. */
  fontSizeLead: "1.25rem",
  /** The large numeric readout, such as the live bid. */
  fontSizeReadout: "clamp(2.25rem, 1.8rem + 2.4vw, 3.25rem)",
  /** The WCAG 2.5.5 touch-target minimum. */
  sizeTouch: "44px",
  /** The large button for a screen's main action. */
  sizeLarge: "56px",
  /** A progress meter's track height. */
  heightMeter: "8px",
  /** Line height for headings. */
  lineHeightTight: "1.1",
  /** Line height for body copy. */
  lineHeightBody: "1.5",
  /** Medium weight for buttons and labels. */
  fontWeightMedium: "500",
  /** 96px, the auction's countdown ring. */
  sizeRing: "96px",
  /** 16px radius for hero panels, one step above a card. */
  radiusLg: "16px",
  /** A compact control, padded to the touch minimum where it sits in a row. */
  sizeCompact: "32px",
  /** A hairline divider between rows. Structure only, not text. */
  colorLine: "rgba(180, 197, 221, 0.16)",
  /** Section heading size: a fluid 24px to 32px. */
  fontSizeSection: "clamp(1.5rem, 1.25rem + 1vw, 2rem)",
  /** Maximum width of a narrow panel, such as the join form. */
  widthNarrow: "24rem",
  /** Bold weight for headings and the wordmark. */
  fontWeightBold: "700",
  /** Semibold weight for the skip link. */
  fontWeightSemibold: "600",
  /** Maximum width of the app shell's main column. */
  widthShell: "1024px",
  /** Hairline rule under the app header. */
  borderWidthHairline: "1px",
  /** Half-pixel line for the tertiary's horizontal corner lines (the snippet's btn-6 `span` lines). */
  borderWidthHairlineHalf: "0.5px",
  /** The thick edge that marks a match with an owner in it. */
  borderWidthAccent: "4px",
  /** Thickness of the edge lines that draw on a button's hover (the snippet's btn-6 and btn-7). */
  borderWidthLine: "2px",
  /** Width of the keyboard focus ring. */
  widthFocusRing: "2px",
  /** Gap between the focus ring and the element it marks. */
  offsetFocusRing: "2px",
});

/**
 * Design tokens for the Crossbeam home page: a floodlit ground at night under a
 * green frosted card, with an AMR lime accent on racing green.
 *
 * Crossbeam replaces the stadium look on the home route only. The other routes
 * keep {@link tokens} until they are restyled, so the two sets live side by
 * side. Text colours carry their contrast against the darkest surface they sit
 * on, measured with both floodlight beams crossing behind them, since the beams
 * lighten whatever is under them.
 */
export const crossbeam = stylex.defineVars({
  /** The night ground, the page background. */
  colorGround: "#07110e",
  /** The turf glow in the middle of the page, behind the cricket ground. */
  colorTurf: "#0d2019",
  /** Chalk, primary text. 12.7:1 or better under two crossed beams. */
  colorChalk: "#eef0f3",
  /** Secondary text. 7.5:1 or better under two crossed beams. */
  colorChalkMuted: "#c2cdc7",
  /** Placeholder text and step numbers. 6.0:1 on the input well. */
  colorChalkFaint: "#8e95a1",
  /** AMR lime, the accent: the submit button, focus rings and selected marks. 12.4:1 on the ground. */
  colorLime: "#cedc00",
  /** Ink on lime. 13.9:1 on {@link crossbeam.colorLime}. */
  colorLimeInk: "#141800",
  /** Field errors. 7.4:1 on the card. Always paired with an icon and words. */
  colorError: "#ff7a6b",
  /** The well under the rocker switch. */
  colorRockerWell: "#08130f",
  /** The pressed half of the rocker switch. */
  colorRockerPressed: "#0a1a15",
  /** The unlit dot on a rocker half. */
  colorDotOff: "#1f3a31",
  /** The input well. */
  colorInput: "#08140f",
  /** A hairline edge on inputs, so the field stays visible without its shadow. */
  colorInputEdge: "rgba(255, 255, 255, 0.04)",
  /** The card's glass edge. */
  colorCardEdge: "rgba(206, 255, 230, 0.09)",
  /** The footer's top rule. */
  colorFooterEdge: "rgba(255, 255, 255, 0.05)",
  /** The footer band, dark enough that the beams never reach its text. */
  colorFooter: "rgba(5, 12, 10, 0.7)",
  /** The pill behind the field caption. */
  colorCaption: "rgba(7, 17, 14, 0.5)",
  /** The tint of a success notice. */
  colorStatus: "rgba(206, 220, 0, 0.08)",
  /** The edge of a success notice. */
  colorStatusEdge: "rgba(206, 220, 0, 0.3)",
  /** The tint of an error notice. */
  colorStatusError: "rgba(255, 122, 107, 0.08)",
  /** The boundary rope on the ground. Decorative. */
  colorRope: "rgba(238, 240, 243, 0.16)",
  /** The 30-yard circle. Decorative. */
  colorCircle: "rgba(238, 240, 243, 0.2)",
  /** The popping creases. Decorative. */
  colorCrease: "rgba(238, 240, 243, 0.55)",

  /** The page backdrop: turf glow over the night ground. */
  gradientPage:
    "radial-gradient(90% 70% at 50% 55%, #0d2019 0%, transparent 70%)",
  /** The ground: mowing stripes over the grass. */
  gradientGround:
    "repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.022) 0 6.25%, transparent 6.25% 12.5%), radial-gradient(circle at 40% 35%, #11352a, #0a241c 70%)",
  /** The pitch strip. */
  gradientPitch: "linear-gradient(180deg, #3b3a2a, #2f2f22)",
  /** A fielder. */
  gradientFielder: "radial-gradient(circle at 35% 30%, #ffffff, #cfd6d2 70%)",
  /** The keeper and the bowler, picked out in lime. */
  gradientFielderLead:
    "radial-gradient(circle at 35% 30%, #ffffff, #cedc00 70%)",
  /** A floodlight housing. */
  gradientLamp: "linear-gradient(160deg, #23262c, #15171b)",
  /** The bracket a floodlight hangs from. */
  gradientBracket: "linear-gradient(90deg, #1d2026, #2c3037)",
  /** A lit bulb. */
  gradientBulb:
    "radial-gradient(circle at 40% 35%, #fffaf2 0 30%, #ffe2b8 70%)",
  /** A bulb at the peak of the success flare. */
  gradientBulbFlare:
    "radial-gradient(circle at 40% 35%, #ffffff 0 25%, #cedc00 75%)",
  /** An unlit bulb, before the lights come on. */
  colorBulbOff: "#2b2e35",
  /** A floodlight beam, fading with distance. */
  gradientBeam:
    "linear-gradient(to bottom, rgba(255, 238, 214, 0.1) 0%, rgba(255, 238, 214, 0.035) 45%, rgba(255, 238, 214, 0) 88%)",
  /** The pool of light where the beams land. */
  gradientPool:
    "radial-gradient(closest-side, rgba(255, 244, 226, 0.1), rgba(255, 244, 226, 0.035) 55%, transparent)",
  /** The faint shade behind copy that sits over the scene. */
  gradientShade:
    "radial-gradient(closest-side, rgba(7, 17, 14, 0.5), rgba(7, 17, 14, 0.28) 60%, transparent)",
  /**
   * The frosted card. Its two alphas scale by `--glass-k` (0 when unset, so the glass is fully transparent by default), which
   * the dev debug panel's transparency slider writes on the root element.
   */
  gradientCard:
    "linear-gradient(170deg, rgba(20, 48, 38, calc(0.74 * var(--glass-k, 0))), rgba(10, 26, 21, calc(0.66 * var(--glass-k, 0))))",
  /** One dimple of the dot-matrix background: a dark pit with a pale rim. */
  gradientDot:
    "radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.55) 0 2px, rgba(140, 220, 180, 0.07) 2.5px 3.5px, transparent 4px)",
  /** A lit dimple, under the sweeping band of the dot-matrix background. */
  gradientDotLit:
    "radial-gradient(circle at 50% 50%, rgba(206, 220, 0, 0.55) 0 2px, rgba(206, 220, 0, 0.1) 2.5px 4px, transparent 5px)",
  /** Fades the dot matrix out toward the edges of the page. */
  maskDots: "radial-gradient(ellipse at 50% 40%, #000 25%, transparent 88%)",
  /** Darkens the page edges over the dot matrix. */
  gradientDotEdge:
    "radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(3, 8, 6, 0.5) 100%)",
  /** The field plan's lines: boundary, circle and pitch. Decorative. */
  colorFieldLine: "rgba(238, 240, 243, 0.13)",
  /** The field plan's creases. Decorative. */
  colorFieldCrease: "rgba(238, 240, 243, 0.2)",
  /** The field plan's pitch fill. Decorative. */
  colorFieldPitch: "rgba(59, 58, 42, 0.16)",
  /** A fielder on the field plan. Decorative. */
  colorFieldFielder: "rgba(238, 240, 243, 0.28)",
  /** The keeper and the bowler on the field plan. Decorative. */
  colorFieldLead: "rgba(206, 220, 0, 0.5)",
  /** The ball's path on the field plan. Decorative. */
  colorFieldBall: "rgba(206, 220, 0, 0.5)",
  /** Darkens the page edges over the field plan. */
  gradientFieldEdge:
    "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(3, 8, 6, 0.5) 100%)",
  /** A raised rocker half. */
  gradientRocker: "linear-gradient(160deg, #173a2f, #0f2a22)",
  /** The submit button. */
  gradientSubmit: "linear-gradient(180deg, #dbe81f, #cedc00)",
  /** The sheen that crosses the submit button. */
  gradientSheen:
    "linear-gradient(100deg, transparent 30%, rgba(255, 255, 255, 0.4) 50%, transparent 70%)",

  /** The ground's lift off the page. Soft: the user asked for subtle shadows. */
  shadowGround:
    "10px 14px 36px rgba(0, 0, 0, 0.32), -8px -8px 24px rgba(120, 200, 160, 0.02)",
  /** The boundary rope's slight inset. */
  shadowRope: "inset 2px 2px 4px rgba(0, 0, 0, 0.18)",
  /** The pitch's lift. */
  shadowPitch:
    "2px 3px 6px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
  /** A fielder's lift. */
  shadowFielder: "1px 1px 3px rgba(0, 0, 0, 0.35)",
  /** A floodlight housing's lift. */
  shadowLamp:
    "4px 6px 14px rgba(0, 0, 0, 0.3), -3px -3px 8px rgba(255, 255, 255, 0.02), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
  /** The bracket's top edge. */
  shadowBracket: "0 1px 0 rgba(255, 255, 255, 0.04)",
  /** The light a lit bulb gives off. Literal light, so it is warm, not a coloured accent glow. */
  shadowBulb:
    "0 0 6px rgba(255, 238, 214, 0.95), 0 0 16px rgba(255, 238, 214, 0.45)",
  /** An unlit bulb, set into its housing. */
  shadowBulbOff:
    "inset 1px 1px 2px rgba(0, 0, 0, 0.7), inset -1px -1px 1px rgba(255, 255, 255, 0.05)",
  /** The card's lift. */
  shadowCard:
    "0 18px 40px -24px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
  /** The rocker well. */
  shadowRockerWell:
    "inset 1px 1px 3px rgba(0, 0, 0, 0.3), inset -1px -1px 2px rgba(255, 255, 255, 0.02)",
  /** A raised rocker half. */
  shadowRockerRaised:
    "2px 3px 6px rgba(0, 0, 0, 0.28), -1px -1px 3px rgba(140, 220, 180, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
  /** The pressed rocker half. */
  shadowRockerPressed:
    "inset 2px 2px 5px rgba(0, 0, 0, 0.35), inset -1px -1px 3px rgba(140, 220, 180, 0.025)",
  /** The unlit dot's inset. */
  shadowDot: "inset 1px 1px 2px rgba(0, 0, 0, 0.6)",
  /** The input well. */
  shadowInput:
    "inset 2px 2px 5px rgba(0, 0, 0, 0.32), inset -1px -1px 3px rgba(140, 220, 180, 0.025)",
  /** The submit button's lift. */
  shadowSubmit:
    "2px 4px 10px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.35)",
  /** The submit button pressed. */
  shadowSubmitPressed: "inset 2px 2px 5px rgba(0, 0, 0, 0.22)",

  /** The card's glass: blur and a little saturation, so the ground reads through it. */
  filterGlass: "blur(22px) saturate(130%)",
  /** The soft edge of a beam. */
  filterBeam: "blur(22px)",

  /** Display face: headings, the wordmark, controls. Loaded by the home layout. */
  fontDisplay: "var(--font-red-hat-display), system-ui, sans-serif",
  /** Text face: body copy, labels, inputs. Loaded by the home layout. */
  fontText: "var(--font-red-hat-text), system-ui, sans-serif",
  /** The headline: a fluid 28px to 54px. */
  fontSizeHeadline: "clamp(1.75rem, 1.05rem + 2.8vw, 3.375rem)",
  /** The form heading. */
  fontSizeFormTitle: "1.375rem",
  /** The form heading on phones. */
  fontSizeFormTitleSmall: "1.1875rem",
  /** The lede under the headline. */
  fontSizeLede: "1.0625rem",
  /** The lobby code as typed. */
  fontSizeCode: "1.25rem",
  /** Rocker labels. */
  fontSizeTab: "0.9375rem",
  /** Labels and secondary lines. */
  fontSizeLabel: "0.875rem",
  /** Hints, errors, the caption and the wordmark. */
  fontSizeHint: "0.8125rem",
  /** The season steps in the footer. */
  fontSizeStep: "0.75rem",
  /** Tight tracking on the headline. */
  trackingHeadline: "-0.035em",
  /** Wide tracking on uppercase labels. */
  trackingCaps: "0.16em",
  /** Wide tracking on the typed lobby code, so each character reads on its own. */
  trackingCode: "0.3em",

  /** The card's corners. */
  radiusCard: "26px",
  /** The card's corners on phones. */
  radiusCardSmall: "22px",
  /** The rocker well's corners. */
  radiusRocker: "16px",
  /** A rocker half's corners. */
  radiusRockerHalf: "11px",
  /** Inputs, the submit button and notices. */
  radiusControl: "14px",
  /** A floodlight housing. */
  radiusLamp: "14px",

  /** The card's width. */
  widthCard: "27rem",
  /** The headline's measure. */
  widthIntro: "40rem",
  /** The lede's measure. */
  widthLede: "32rem",
  /** Space above the headline, so it starts below the floodlights. */
  spaceIntroTop: "5.5rem",
  /** The card's padding: 18px on phones up to 32px. */
  spaceCard: "clamp(1.125rem, 4vw, 2rem)",
  /** Side padding for the masthead and footer. */
  spaceGutter: "clamp(1rem, 4vw, 3rem)",
  /** The masthead's height. */
  heightMasthead: "4.25rem",
  /** The masthead's height on phones. */
  heightMastheadSmall: "3.25rem",
  /** Input height. Above the 44px touch minimum. */
  heightInput: "50px",
  /** The submit button's height. */
  heightSubmit: "54px",
  /** A rocker half's height. */
  heightTab: "48px",
  /** The dot on a rocker half and the caption. */
  sizeDot: "8px",
  /** One floodlight bulb. */
  sizeBulb: "10px",
  /** One floodlight bulb on tablets. */
  sizeBulbSmall: "8px",

  /** The lights coming on and the ground settling in. */
  durationScene: "1600ms",
  /** The card rising in. */
  durationCard: "1100ms",
  /** The fielders moving between fields. */
  durationField: "1150ms",
  /** The panel that is leaving. The lobby entry hides it after the same delay. */
  durationPanelOut: "320ms",
  /** The panel that is arriving. */
  durationPanelIn: "600ms",
  /** A beam's slow breathing, one way. */
  durationBreathe: "9s",
  /** One turn of the 30-yard circle. */
  durationTurn: "120s",
  /** The fielders' curve: a long, even glide that settles. */
  easingField: "cubic-bezier(0.5, 0, 0.15, 1)",
  /** Ferrari rosso corsa, the fill behind a failed notice's icon. White on it is 5.6:1. */
  colorRosso: "#d40000",
  /** Ink on {@link crossbeam.colorRosso}. */
  colorOnRosso: "#ffffff",
  /** McLaren papaya, warnings. 7.1:1 on the notice surfaces. */
  colorPapaya: "#ff8000",
  /** Ink on papaya. */
  colorPapayaInk: "#1f0f00",
  /** Gulf powder blue, info. 10.4:1 on the notice surfaces. */
  colorGulf: "#9cc4e8",
  /** Ink on Gulf blue. */
  colorGulfInk: "#08131f",
  /** The recessed pitch-report tray under the lobby card. */
  colorTray: "#0a1612",
  /** The scoreboard slab: a raised dark face. */
  gradientSlab: "linear-gradient(165deg, #10231c, #0a1813)",
  /** The scoreboard's lift. */
  shadowSlab:
    "6px 10px 22px rgba(0, 0, 0, 0.38), -3px -3px 10px rgba(140, 220, 180, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
  /** The tone flap on the scoreboard. */
  shadowFlap:
    "inset 0 1px 0 rgba(255, 255, 255, 0.25), 1px 2px 4px rgba(0, 0, 0, 0.35)",
  /** The tray's recess, and its soft lift off the page. */
  shadowTray:
    "inset 0 10px 14px -8px rgba(0, 0, 0, 0.55), inset -1px -1px 3px rgba(140, 220, 180, 0.03), 4px 10px 22px -10px rgba(0, 0, 0, 0.45)",
  /** How far the tray tucks under the card above it, in px. */
  spaceTrayTuck: "22px",
  /** The scoreboard's width. */
  widthSlab: "30rem",

  /** Giallo Modena, the admin badge. 12:1 against its ink. */
  colorGiallo: "#ffd100",
  /** Ink on giallo. */
  colorGialloInk: "#1c1600",
  /** A hairline between raised surfaces. */
  colorHairline: "rgba(255, 255, 255, 0.07)",
  /** A recessed tile: a franchise another owner has locked. */
  colorTileTaken: "#050b08",
  /** A raised franchise tile. */
  gradientTile: "linear-gradient(145deg, #15271f, #0d1915)",
  /** The viewer's own locked franchise. */
  gradientTileMine: "linear-gradient(145deg, #1b2008, #12150a)",
  /** The rail's raised plate and the owner rows. */
  shadowTile:
    "5px 8px 16px rgba(0, 0, 0, 0.38), -3px -3px 10px rgba(140, 220, 180, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.04)",
  /** A recessed tile and the code plate. */
  shadowTileInset:
    "inset 3px 3px 8px rgba(0, 0, 0, 0.6), inset -2px -2px 6px rgba(140, 220, 180, 0.03)",
  /** The lobby room's maximum width. */
  widthRoom: "74rem",
  /** The rail's width on wide screens. */
  widthRail: "21.5rem",
});

/**
 * The league screen's neumorphic palette, from the diagonal-pill prototype. Carbon is the dark
 * surface family: wells are carbon 0, raised cards carbon 2. Every text colour is at least 4.5:1
 * on the carbon it sits on.
 */
export const league = stylex.defineVars({
  /** The deepest well: inset rows and chips. */
  carbon0: "#08090b",
  /** The page under the cards. */
  carbon1: "#0d0f12",
  /** A raised card. */
  carbon2: "#14171c",
  /** A pill and a raised button's top. */
  carbon3: "#1b1f25",
  /** A tag. */
  carbon4: "#262b33",
  /** Secondary text. 7.9:1 on carbon 2. */
  chalk2: "#a9afba",
  /** Tertiary text. 6.1:1 on carbon 2. */
  chalk3: "#8e95a1",
  /** The glass edge. */
  glassLine: "rgba(255, 255, 255, 0.09)",
  /** The glass fill. */
  glass: "rgba(255, 255, 255, 0.045)",
  /** The dark half of a raised shadow. */
  shadeDark: "rgba(0, 0, 0, 0.42)",
  /** The light half of a raised shadow. */
  shadeLight: "rgba(255, 255, 255, 0.028)",
  /** The in-play chip. */
  papaya: "#ff8000",
  /** Ink on papaya. */
  papayaInk: "#1f0f00",
  /** The paused chip and the pause ring. */
  giallo: "#ffd100",
  /** Ink on giallo. */
  gialloInk: "#1c1600",
  /** The raised surface of a button. */
  gradientButton: "linear-gradient(145deg, #1d2127, #13161a)",
  /** A raised button or card: dark drop shadow and a faint light one. */
  shadowRaised:
    "5px 5px 12px rgba(0, 0, 0, 0.42), -3px -3px 10px rgba(255, 255, 255, 0.028)",
  /** A raised card. */
  shadowCard:
    "5px 5px 12px rgba(0, 0, 0, 0.5), -2px -2px 8px rgba(255, 255, 255, 0.028)",
  /** An inset well. */
  shadowWell:
    "inset 3px 3px 8px rgba(0, 0, 0, 0.55), inset -2px -2px 6px rgba(255, 255, 255, 0.028)",
  /** The easing the screen moves on. */
  easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
});
