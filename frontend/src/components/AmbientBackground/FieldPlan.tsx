import * as stylex from "@stylexjs/stylex";

import { styles } from "./FieldPlan.styles";

/** Where the eleven fielders stand, in the diagram's 1000 by 1000 space. */
const FIELDERS: readonly (readonly [number, number])[] = [
  [500, 230],
  [690, 300],
  [770, 470],
  [700, 650],
  [540, 770],
  [360, 720],
  [260, 560],
  [280, 370],
  [420, 290],
  [610, 400],
  [420, 610],
];

/** Which fielders are picked out in lime: the keeper's end and the bowler's. */
const LEADS: ReadonlySet<number> = new Set([5, 6]);

/**
 * The background for the app-wide error pages: a field plan with the boundary,
 * the 30-yard circle, the pitch and its creases, eleven fielders and a ball path.
 * It is decorative, so it is hidden from assistive technology. It sits at
 * `z-index: -1`, so the shell that holds it must form its own stacking context
 * (`isolation: isolate`). Its motion is over in under five seconds.
 *
 * @returns The background layer.
 */
export function FieldPlan() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.layer)}>
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
        {...stylex.props(styles.svg)}
      >
        <circle
          cx="500"
          cy="500"
          r="470"
          pathLength="1"
          {...stylex.props(styles.line)}
        />
        <circle
          cx="500"
          cy="500"
          r="270"
          pathLength="1"
          {...stylex.props(styles.line, styles.dashed)}
        />
        <rect
          x="468"
          y="392"
          width="64"
          height="216"
          rx="5"
          pathLength="1"
          {...stylex.props(styles.line, styles.pitch)}
        />
        <path
          d="M452 430H548M452 570H548"
          pathLength="1"
          {...stylex.props(styles.line, styles.crease)}
        />
        <path
          d="M500 392V608"
          pathLength="1"
          {...stylex.props(styles.line, styles.crease)}
        />
        {FIELDERS.map(([x, y], index) => (
          <circle
            // Eleven fixed positions that never reorder.
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed positions
            key={index}
            cx={x}
            cy={y}
            r="9"
            {...stylex.props(
              styles.fielder,
              LEADS.has(index) && styles.lead,
              styles.delay(index),
            )}
          />
        ))}
        <path
          d="M500 430 C 640 380, 760 330, 880 220"
          pathLength="1"
          {...stylex.props(styles.ball)}
        />
      </svg>
      <div {...stylex.props(styles.edge)} />
    </div>
  );
}
