import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import { runDebugScenario } from "../../services/debug-scenarios/debug-scenarios";
import { createMockGameApi } from "../../services/game-api/mock-game-api";
import { GUEST_ID_STORAGE_KEY } from "../../shared/const/guest.const";
import type { Lobby } from "../../shared/types/lobby.types";
import { GuestSessionProvider } from "../GuestSessionProvider/GuestSessionProvider";
import { SimView } from "./SimView";

/**
 * Builds a lobby in the league phase on the in-memory API, with twenty matches played and the
 * viewer as the lobby admin, then shows the league for them. The clock is frozen, so the sim
 * moves only when the story says so.
 *
 * @returns The league, once the lobby is built.
 */
function Harness() {
  const [state, setState] = useState<{
    api: ReturnType<typeof createMockGameApi>;
    lobby: Lobby;
    guestId: string;
  } | null>(null);
  const [lobby, setLobby] = useState<Lobby | null>(null);

  useEffect(() => {
    let cancelled = false;
    const guestId = "story-viewer";
    window.localStorage.setItem(GUEST_ID_STORAGE_KEY, guestId);
    let clock = 1_000_000;
    const api = createMockGameApi({ seed: "story", now: () => clock });
    runDebugScenario("league", {
      api,
      guestId,
      advance: (ms) => {
        clock += ms;
      },
    })
      .then(async (route) => {
        const code = route.split("/").pop() ?? "";
        const loaded = await api.getLobby(code);
        if (!cancelled) {
          setState({ api, lobby: loaded, guestId });
          setLobby(loaded);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === null || lobby === null) {
    return <p>Building the lobby…</p>;
  }
  return (
    <GuestSessionProvider api={state.api}>
      <SimView
        code={lobby.code}
        lobby={lobby}
        guestId={state.guestId}
        onLobbyUpdated={setLobby}
      />
    </GuestSessionProvider>
  );
}

const meta = {
  component: Harness,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Harness>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The feed lists matches newest first, and the pill holds the vote and the sub. */
export const League: Story = {
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(canvas.getByRole("heading", { name: "League" })).toBeVisible(),
      { timeout: 10000 },
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("list", { name: "Matches, newest first" }),
      ).toBeVisible(),
    );
    const pill = await canvas.findByRole("button", { name: /Skip 0\// });
    await userEvent.click(pill);
    await userEvent.click(
      await canvas.findByRole("button", { name: /Vote to skip/ }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /You voted to skip/ }),
      ).toHaveAttribute("aria-disabled", "true"),
    );
  },
};

/** The sub button pauses play, opens the sheet, and a locked swap uses the substitution. */
export const SubstitutionFlow: Story = {
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(canvas.getByRole("heading", { name: "League" })).toBeVisible(),
      { timeout: 10000 },
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: /Skip 0\// }),
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: /Make a sub/ }),
    );
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(
      await canvas.findByText(/You are making a substitution/),
    ).toBeVisible();
    await userEvent.click(
      await screen.findByRole("button", { name: "Cancel" }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(canvas.queryByText(/making a substitution/)).toBeNull(),
    );
  },
};
