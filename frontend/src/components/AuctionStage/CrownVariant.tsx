import * as stylex from "@stylexjs/stylex";
import { useId } from "react";
import { base } from "../../shared/const/stage-base.styles";
import { lotView } from "../../shared/utils/auction-stage";
import { formatLakhs } from "../../shared/utils/format-money";
import type { StageViewProps } from "./auction-stage.types";
import { DialBid } from "./DialBid";
import { LotDial } from "./LotDial";
import { DoneCard, LotIdentity } from "./LotParts";
import { OwnerList } from "./OwnerList";
import { StageTitle, ToolButton } from "./StageChrome";
import { StatusCounts } from "./StatusCounts";
import { common, crownStyles } from "./variants.styles";

/**
 * Variation 3, Crown: one wide lot tile. The dial holds only the bid and the clock, and the
 * player, the base price and the bid button sit beside it, so the eye reads left to right from
 * "how much, how long" to "who, and what to do". Status keys run across under it, then owners.
 *
 * @param props - The auction and the handlers.
 * @returns The variation.
 */
export function CrownVariant(props: StageViewProps) {
  const { auction, guestId, owners, active, onOpen } = props;
  const view = lotView(auction, guestId, props.now);
  const id = useId();
  return (
    <div {...stylex.props(common.stack)}>
      <header {...stylex.props(common.enter)}>
        <StageTitle
          lobbyName={props.lobbyName}
          showHeading={props.showHeading}
          auction={auction}
        />
      </header>
      <section
        aria-labelledby={`${id}-lot`}
        {...stylex.props(
          base.glass,
          crownStyles.lot,
          common.enter,
          common.delay(100),
        )}
      >
        {view ? (
          <>
            <LotDial
              view={view}
              owners={owners}
              guestId={guestId}
              size="bare"
              headingId={`${id}-lot`}
            />
            <div {...stylex.props(crownStyles.facts)}>
              <LotIdentity lot={view.lot} headingId={`${id}-lot`} large />
              <p {...stylex.props(crownStyles.baseRow)}>
                Base price{" "}
                <span {...stylex.props(crownStyles.baseValue)}>
                  {formatLakhs(view.lot.player.basePrice)}
                </span>
              </p>
              <DialBid stage={props} view={view} noteId={`${id}-note`} />
            </div>
          </>
        ) : (
          <DoneCard
            auction={auction}
            guestId={guestId}
            onOpen={onOpen}
            headingId={`${id}-lot`}
          />
        )}
      </section>
      <div {...stylex.props(crownStyles.band, common.enter, common.delay(220))}>
        <StatusCounts
          auction={auction}
          active={active}
          onOpen={onOpen}
          form="tiles"
        />
        <ToolButton
          kind="log"
          auction={auction}
          active={active}
          onOpen={onOpen}
        />
      </div>
      <OwnerList
        auction={auction}
        owners={owners}
        guestId={guestId}
        active={active}
        onOpen={onOpen}
        form="tiles"
      />
    </div>
  );
}
