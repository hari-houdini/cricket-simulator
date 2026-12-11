import * as stylex from "@stylexjs/stylex";

import { crossbeam } from "../../shared/const/tokens.stylex";

/**
 * The tone colours shared by the two notice variants, the scoreboard
 * ({@link Toast}) and the pitch report ({@link PitchReport}).
 *
 * `text` colours an icon or line on a dark surface. `flap` is the solid fill
 * the scoreboard puts behind its icon, with ink that clears 4.5:1 on it. Each
 * tone also has its own icon shape, so colour is never the only signal.
 */
export const toneStyles = stylex.create({
  textError: { color: crossbeam.colorError },
  textWarning: { color: crossbeam.colorPapaya },
  textInfo: { color: crossbeam.colorGulf },
  textSuccess: { color: crossbeam.colorLime },
  flapError: {
    backgroundColor: crossbeam.colorRosso,
    color: crossbeam.colorOnRosso,
  },
  flapWarning: {
    backgroundColor: crossbeam.colorPapaya,
    color: crossbeam.colorPapayaInk,
  },
  flapInfo: {
    backgroundColor: crossbeam.colorGulf,
    color: crossbeam.colorGulfInk,
  },
  flapSuccess: {
    backgroundColor: crossbeam.colorLime,
    color: crossbeam.colorLimeInk,
  },
  /** The stroke of a progress or crease line. */
  lineError: { backgroundColor: crossbeam.colorError },
  lineWarning: { backgroundColor: crossbeam.colorPapaya },
  lineInfo: { backgroundColor: crossbeam.colorGulf },
  lineSuccess: { backgroundColor: crossbeam.colorLime },
});

/** The three kinds of tone style a notice picks from. */
export type ToneKind = "text" | "flap" | "line";

/**
 * Picks the tone style for a notice.
 *
 * @param kind - Which family: icon text, flap fill, or line.
 * @param tone - The notice's tone.
 * @returns The StyleX rule to apply.
 */
export function toneStyle(
  kind: ToneKind,
  tone: "error" | "warning" | "info" | "success",
) {
  const key = `${kind}${tone[0]?.toUpperCase()}${tone.slice(1)}` as const;
  return toneStyles[key as keyof typeof toneStyles];
}
