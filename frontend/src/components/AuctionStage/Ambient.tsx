import * as stylex from "@stylexjs/stylex";
import { stage } from "../../shared/const/auction-stage.stylex";
import { media } from "../../shared/const/stage-media.stylex";

const drift = stylex.keyframes({
  "0%": { transform: "translate3d(0, 0, 0) scale(1)" },
  "50%": { transform: "translate3d(6%, 8%, 0) scale(1.12)" },
  "100%": { transform: "translate3d(-4%, 3%, 0) scale(0.96)" },
});

const styles = stylex.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: -1,
    overflow: "hidden",
    pointerEvents: "none",
    borderRadius: "inherit",
  },
  orb: {
    position: "absolute",
    width: "min(70vw, 34rem)",
    height: "min(70vw, 34rem)",
    borderRadius: "50%",
    backgroundImage:
      "radial-gradient(circle at 50% 50%, rgba(var(--team-rgb), 0.34), rgba(var(--team-rgb), 0) 68%)",
    filter: "blur(28px)",
    opacity: 0.85,
    animationName: { default: drift, [media.still]: "none" },
    animationDirection: "alternate",
    animationDuration: "14s",
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  },
  orbA: { left: "-18%", top: "-14%" },
  orbB: {
    right: "-22%",
    bottom: "-10%",
    animationDelay: "-6s",
    opacity: 0.5,
  },
  grain: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundImage: `linear-gradient(180deg, ${stage.ground} 0%, transparent 30%, transparent 70%, ${stage.ground} 100%)`,
    opacity: 0.55,
  },
});

/**
 * The glow behind the page: two slow blobs in the lot's team colour, with the ground fading
 * back in at the edges. Pure decoration, hidden from screen readers, and still under
 * reduced motion.
 *
 * @returns The ambient layer.
 */
export function Ambient() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.wrap)}>
      <span {...stylex.props(styles.orb, styles.orbA)} />
      <span {...stylex.props(styles.orb, styles.orbB)} />
      <span {...stylex.props(styles.grain)} />
    </div>
  );
}
