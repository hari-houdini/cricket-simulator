import * as stylex from "@stylexjs/stylex";

import { crossbeam, tokens } from "../../shared/const/tokens.stylex";

const groundIn = stylex.keyframes({
  from: {
    opacity: 0,
    transform: "translate(-50%, -50%) scale(0.92) rotate(-8deg)",
  },
});

const turn = stylex.keyframes({
  to: { transform: "rotate(360deg)" },
});

const fielderIn = stylex.keyframes({
  from: { opacity: 0, transform: "translate(-50%, -50%) scale(0.4)" },
});

const bulbOn = stylex.keyframes({
  from: {
    backgroundImage: "none",
    backgroundColor: crossbeam.colorBulbOff,
    boxShadow: crossbeam.shadowBulbOff,
  },
});

const bulbFlare = stylex.keyframes({
  "30%": { backgroundImage: crossbeam.gradientBulbFlare },
});

const coneRise = stylex.keyframes({
  from: { opacity: 0, transform: "scaleY(0.55)" },
});

const breathe = stylex.keyframes({
  to: { opacity: 0.8 },
});

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
});

const poolFlash = stylex.keyframes({
  "30%": { transform: "scale(1.3)" },
});

/**
 * The floodlit scene behind the home page: the cricket ground with its eleven
 * fielders, two floodlight banks with their beams, and the pool of light where
 * the beams land. All of it is decoration, fixed behind the page.
 *
 * Every animation is off under reduced motion, which leaves each part in its
 * resting state. The beams' angle comes from the `--aim` property that
 * {@link useFollowingFloodlights} writes on each rig.
 */
export const styles = stylex.create({
  scene: {
    position: "fixed",
    inset: 0,
    zIndex: 0,
    overflow: "hidden",
    pointerEvents: "none",
  },
  /**
   * The ground. It is a size container, so the fielders place themselves in
   * container units and stay on the ground at any width.
   */
  ground: {
    position: "absolute",
    left: "50%",
    top: {
      default: "58vh",
      "@media (max-width: 767px)": "62vh",
    },
    width: {
      default: "min(150vw, 60rem, 110vh)",
      "@media (max-width: 767px)": "165vw",
    },
    aspectRatio: "1",
    containerType: "size",
    borderRadius: "50%",
    backgroundImage: crossbeam.gradientGround,
    boxShadow: crossbeam.shadowGround,
    transform: "translate(-50%, -50%)",
    animationName: {
      default: groundIn,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: crossbeam.durationScene,
    animationTimingFunction: tokens.easingOut,
    animationDelay: "100ms",
    animationFillMode: "backwards",
    // The boundary rope.
    "::before": {
      content: '""',
      position: "absolute",
      inset: "3.5%",
      borderRadius: "50%",
      borderWidth: "2px",
      borderStyle: "solid",
      borderColor: crossbeam.colorRope,
      boxShadow: crossbeam.shadowRope,
    },
    // The 30-yard circle, turning slowly.
    "::after": {
      content: '""',
      position: "absolute",
      inset: "24%",
      borderRadius: "50%",
      borderWidth: "1.5px",
      borderStyle: "dashed",
      borderColor: crossbeam.colorCircle,
      animationName: {
        default: turn,
        "@media (prefers-reduced-motion: reduce)": "none",
      },
      animationDuration: crossbeam.durationTurn,
      animationTimingFunction: "linear",
      animationIterationCount: "infinite",
    },
  },
  pitch: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: "7%",
    height: "26%",
    borderRadius: tokens.spaceXs,
    backgroundImage: crossbeam.gradientPitch,
    boxShadow: crossbeam.shadowPitch,
    transform: "translate(-50%, -50%)",
    // The popping creases at each end.
    "::before": {
      content: '""',
      position: "absolute",
      left: "-20%",
      right: "-20%",
      top: "12%",
      height: "1.5px",
      backgroundColor: crossbeam.colorCrease,
    },
    "::after": {
      content: '""',
      position: "absolute",
      left: "-20%",
      right: "-20%",
      bottom: "12%",
      height: "1.5px",
      backgroundColor: crossbeam.colorCrease,
    },
  },
  fielder: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: "max(8px, 2.2cqw)",
    height: "max(8px, 2.2cqw)",
    borderRadius: "50%",
    backgroundImage: crossbeam.gradientFielder,
    boxShadow: crossbeam.shadowFielder,
    transitionProperty: "transform",
    transitionDuration: {
      default: crossbeam.durationField,
      "@media (prefers-reduced-motion: reduce)": "0ms",
    },
    transitionTimingFunction: crossbeam.easingField,
    animationName: {
      default: fielderIn,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "800ms",
    animationTimingFunction: tokens.easingOut,
    animationFillMode: "backwards",
  },
  fielderLead: {
    backgroundImage: crossbeam.gradientFielderLead,
  },
  /**
   * Where one fielder stands, and when it moves and appears. The position is in
   * container units from the centre of the ground.
   *
   * @param transform - The fielder's translate.
   * @param transitionDelay - The wait before it moves to a new field.
   * @param animationDelay - The wait before it appears on load.
   */
  fielderAt: (
    transform: string,
    transitionDelay: string,
    animationDelay: string,
  ) => ({
    transform,
    transitionDelay,
    animationDelay,
  }),
  /** A floodlight rig: a zero-size point at the lamp's face that the beam swings from. */
  rig: {
    position: "absolute",
    width: 0,
    height: 0,
    top: {
      default: "8.5rem",
      "@media (min-width: 768px) and (max-width: 1023px)": "7.75rem",
      "@media (max-width: 767px)": "34vh",
    },
  },
  /** On phones the lamps leave the screen and the beams come in from the sides, below the headline. */
  rigLeft: {
    left: {
      default: "6vw",
      "@media (min-width: 768px) and (max-width: 1023px)": "7vw",
      "@media (max-width: 767px)": "-1rem",
    },
  },
  rigRight: {
    left: {
      default: "94vw",
      "@media (min-width: 768px) and (max-width: 1023px)": "93vw",
      "@media (max-width: 767px)": "calc(100vw + 1rem)",
    },
  },
  lamp: {
    position: "absolute",
    left: 0,
    top: 0,
    display: {
      default: "grid",
      "@media (max-width: 767px)": "none",
    },
    gridTemplateColumns: {
      default: `repeat(6, ${crossbeam.sizeBulb})`,
      "@media (max-width: 1023px)": `repeat(6, ${crossbeam.sizeBulbSmall})`,
    },
    gap: "7px",
    paddingBlock: crossbeam.sizeBulb,
    paddingInline: "13px",
    borderRadius: crossbeam.radiusLamp,
    backgroundImage: crossbeam.gradientLamp,
    boxShadow: crossbeam.shadowLamp,
    transformOrigin: "50% 100%",
    // The housing turns a little with its beam.
    transform: "translate(-50%, -100%) rotate(calc(var(--aim, 0) * 0.3deg))",
    // The bracket out to the edge of the screen, so nothing crosses the masthead.
    "::before": {
      content: '""',
      position: "absolute",
      top: "40%",
      width: "14vw",
      height: "3px",
      borderRadius: "2px",
      backgroundImage: crossbeam.gradientBracket,
      boxShadow: crossbeam.shadowBracket,
    },
  },
  lampLeft: {
    "::before": { right: "100%" },
  },
  lampRight: {
    "::before": { left: "100%", transform: "scaleX(-1)" },
  },
  bulb: {
    width: {
      default: crossbeam.sizeBulb,
      "@media (max-width: 1023px)": crossbeam.sizeBulbSmall,
    },
    height: {
      default: crossbeam.sizeBulb,
      "@media (max-width: 1023px)": crossbeam.sizeBulbSmall,
    },
    borderRadius: "50%",
    backgroundImage: crossbeam.gradientBulb,
    boxShadow: crossbeam.shadowBulb,
    animationName: {
      default: bulbOn,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "220ms",
    animationTimingFunction: "steps(2, jump-none)",
    animationFillMode: "backwards",
  },
  /** The lights flare once when a lobby is created or joined. */
  bulbFlare: {
    animationName: {
      default: bulbFlare,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: tokens.durationReveal,
    animationTimingFunction: tokens.easingOut,
    animationFillMode: "none",
  },
  /**
   * When a bulb lights or flares.
   *
   * @param animationDelay - The wait, so the bank lights in {@link BULB_ORDER}.
   */
  bulbAt: (animationDelay: string) => ({ animationDelay }),
  /** The beam. The blur sits here, on the wrapper, so the clipped shape below gets soft edges. */
  beam: {
    position: "absolute",
    left: 0,
    top: 0,
    width: "64rem",
    height: "115vh",
    transformOrigin: "50% 0",
    transform: "translateX(-50%) rotate(calc(var(--aim, 0) * 1deg))",
    filter: crossbeam.filterBeam,
    animationName: {
      default: breathe,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: crossbeam.durationBreathe,
    animationTimingFunction: "ease-in-out",
    animationDelay: "3s",
    animationIterationCount: "infinite",
    animationDirection: "alternate",
  },
  cone: {
    width: "100%",
    height: "100%",
    clipPath: "polygon(46% 0, 54% 0, 84% 100%, 16% 100%)",
    backgroundImage: crossbeam.gradientBeam,
    transformOrigin: "50% 0",
    animationName: {
      default: coneRise,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: crossbeam.durationScene,
    animationTimingFunction: tokens.easingOut,
    animationDelay: "1.1s",
    animationFillMode: "backwards",
  },
  coneRight: {
    animationDelay: "1.4s",
  },
  /** The pool's position. {@link useFollowingFloodlights} moves it with a transform. */
  pool: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  /** The light itself, centred on the pool's position. */
  poolLight: {
    width: {
      default: "30rem",
      "@media (max-width: 767px)": "18rem",
    },
    height: {
      default: "18.6rem",
      "@media (max-width: 767px)": "11.2rem",
    },
    marginTop: {
      default: "-9.3rem",
      "@media (max-width: 767px)": "-5.6rem",
    },
    marginLeft: {
      default: "-15rem",
      "@media (max-width: 767px)": "-9rem",
    },
    borderRadius: "50%",
    backgroundImage: crossbeam.gradientPool,
    animationName: {
      default: fadeIn,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "1400ms",
    animationTimingFunction: tokens.easingOut,
    animationDelay: "1.2s",
    animationFillMode: "backwards",
  },
  poolFlash: {
    animationName: {
      default: poolFlash,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "1100ms",
    animationDelay: "0s",
    animationFillMode: "none",
  },
});
