import { Suspense } from "react";

import { ProtoLobbyRoute } from "../../../_components/ProtoLobbyRoute";

/**
 * The lobby. Before the auction it is the waiting room (the Command rail and
 * the franchise picker); after it starts, the auction and the season follow in
 * journey order. The lobby name is the page's `h1`.
 *
 * @returns The lobby step.
 */
export default function LobbyPage() {
  return (
    <Suspense fallback={<p>Loading lobby…</p>}>
      <ProtoLobbyRoute />
    </Suspense>
  );
}
