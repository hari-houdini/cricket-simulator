import * as stylex from "@stylexjs/stylex";

import { crossbeam, league } from "../../shared/const/tokens.stylex";

const still = "@media (prefers-reduced-motion: reduce)";

const drop = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(-10px)" },
});

/** StyleX rules for {@link SimView}, from the diagonal-pill prototype. */
export const styles = stylex.create({
  page: {
    display: "block",
    boxSizing: "border-box",
    width: "min(100%, 800px)",
    marginInline: "auto",
    paddingBlock: "0 120px",
    color: crossbeam.colorChalk,
  },
  bar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    paddingBlock: "8px 16px",
  },
  heading: {
    margin: 0,
    fontFamily: crossbeam.fontDisplay,
    fontSize: "clamp(1.5rem, 6vw, 2.125rem)",
    fontWeight: 800,
    lineHeight: 1.1,
  },
  sub: {
    margin: 0,
    color: league.chalk2,
    fontSize: "0.875rem",
  },
  banner: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-start",
    marginBottom: "12px",
    paddingBlock: "12px",
    paddingInline: "14px",
    borderRadius: "16px",
    backgroundColor: "rgba(255,209,0,0.08)",
    boxShadow: "inset 0 0 0 1px rgba(255,209,0,0.42)",
    animationName: { default: drop, [still]: "none" },
    animationDuration: "500ms",
    animationFillMode: "both",
    animationTimingFunction: league.easeOut,
  },
  bannerDone: {
    backgroundColor: "rgba(206,220,0,0.07)",
    boxShadow: "inset 0 0 0 1px rgba(206,220,0,0.4)",
  },
  bannerIcon: { flexShrink: 0, marginTop: "2px", color: league.giallo },
  bannerIconDone: { color: crossbeam.colorLime },
  bannerTitle: { display: "block", color: crossbeam.colorChalk },
  bannerText: {
    margin: 0,
    color: league.chalk2,
    fontSize: "0.9375rem",
  },
  feed: {
    display: "grid",
    gap: "14px",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  loading: { margin: 0, color: crossbeam.colorChalk },
});
