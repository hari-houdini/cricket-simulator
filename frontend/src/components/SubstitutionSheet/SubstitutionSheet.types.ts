import type { Squad } from "../../shared/types/squad.types";

/** Props for {@link SubstitutionSheet}. */
export type SubstitutionSheetProps = {
  /** The owner's squad and saved XI. */
  readonly squad: Squad;
  /** The lobby's round, which decides whether the XI is locked yet. */
  readonly round: number;
  /** The control that opened the sheet, which gets focus back. */
  readonly opener: HTMLElement | null;
  /** True while a call is under way, so the confirm button cannot be pressed twice. */
  readonly pending: boolean;
  /** Seconds the owner has before play resumes without the substitution. */
  readonly seconds: number;
  /** Locks the swap in. */
  readonly onConfirm: (outPlayerId: string, inPlayerId: string) => void;
  /** Closes the sheet without substituting. The substitution stays available. */
  readonly onCancel: () => void;
};
