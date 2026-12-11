import * as stylex from "@stylexjs/stylex";

/**
 * Hides an element visually and keeps it for screen readers. Use it for live
 * regions and for text that says in words what a picture shows.
 */
export const visuallyHidden = stylex.create({
  hidden: {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
});
