import type { LotView } from "../../shared/utils/auction-stage";
import type { StageViewProps } from "./auction-stage.types";
import { LotAction } from "./LotParts";

/** The props for {@link DialBid}. */
type DialBidProps = {
  /** The stage's props, for the bid handlers. */
  readonly stage: StageViewProps;
  /** The open lot. */
  readonly view: LotView;
  /** The id of the element that explains why the button is off. */
  readonly noteId: string;
};

/**
 * The bid area under a dial: the button as a pill, or the reason the viewer cannot bid.
 *
 * @param props - The stage's props, the lot view and the note id.
 * @returns The bid area.
 */
export function DialBid({ stage, view, noteId }: DialBidProps) {
  return (
    <LotAction
      lot={view.lot}
      panel={view.panel}
      squad={view.squad}
      pending={stage.pending}
      onBid={stage.onBid}
      {...(stage.onOpenRules ? { onOpenRules: stage.onOpenRules } : {})}
      pill
      noteId={noteId}
    />
  );
}
