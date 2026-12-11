import { object, string, enum as zodEnum } from "zod";

/**
 * Tones for a notice. `error` is announced as an alert. The others are status
 * messages, which screen readers announce politely without interrupting.
 */
export const toastTones = ["info", "success", "warning", "error"] as const;

/**
 * What a notice says. `title` is the headline and `message` the detail under
 * it. A notice with only a `message` shows it as the headline.
 */
export const toastSchema = object({
  tone: zodEnum(toastTones).default("info"),
  title: string().min(1).optional(),
  message: string().min(1),
});

/**
 * What the pitch report says. The title is required, because the tray is about
 * one thing, and the detail is optional.
 */
export const pitchReportSchema = object({
  tone: zodEnum(toastTones).default("info"),
  title: string().min(1),
  message: string().min(1).optional(),
});
