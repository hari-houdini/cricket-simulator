import type { z } from "zod";

import type { pitchReportSchema, toastSchema } from "./Toast.schema";

/**
 * Props the {@link Toast} component accepts. The schema owns the words;
 * `onDismiss` shows a dismiss button, and `lifeMs` draws a bar that drains over
 * the notice's lifetime.
 */
export type ToastProps = z.input<typeof toastSchema> & {
  /** Called when the guest dismisses the notice. Without it, no dismiss button is shown. */
  readonly onDismiss?: () => void;
  /** How long the notice lasts, in ms. Leave it out for a notice that stays until dismissed. */
  readonly lifeMs?: number;
};

/** What the pitch report says, derived from {@link pitchReportSchema}. */
export type PitchReportNotice = z.input<typeof pitchReportSchema>;
