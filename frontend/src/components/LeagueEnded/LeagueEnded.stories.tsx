import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { finalStandings } from "../FinalTable/FinalTable.mock";
import { LeagueEnded } from "./LeagueEnded";

const meta = {
  component: LeagueEnded,
  parameters: { layout: "fullscreen" },
  args: {
    lobbyName: "Sunday Super Kings",
    code: "QX7R2K",
    standings: finalStandings,
    owners: [
      { guestId: "asha", displayName: "Asha", franchiseId: "mi" },
      { guestId: "ravi", displayName: "Ravi", franchiseId: "rcb" },
      { guestId: "meera", displayName: "Meera", franchiseId: "csk" },
      { guestId: "dev", displayName: "Dev", franchiseId: "kkr" },
    ],
    viewerId: "asha",
    isAdmin: true,
    adminName: "Asha",
    pending: false,
    onProceed: fn(),
  },
} satisfies Meta<typeof LeagueEnded>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The admin sees the table and the one button that starts the playoffs for the lobby. */
export const Admin: Story = {
  play: async ({ canvas, args }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("heading", { name: "The league is over" }),
      ).toBeVisible(),
    );
    await expect(
      canvas.getByRole("heading", { name: "Final table" }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Start the playoffs" }),
    );
    await expect(args.onProceed).toHaveBeenCalledTimes(1);
  },
};

/** Every other owner has no button, and is told who they are waiting for. */
export const WaitingForTheAdmin: Story = {
  args: { isAdmin: false, viewerId: "ravi" },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByText("Waiting for Asha to start the playoffs"),
      ).toBeVisible(),
    );
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByText("Ravi (you)")).toBeVisible();
  },
};

/** While the admin's request is in flight the button reads as busy and cannot be pressed again. */
export const Starting: Story = {
  args: { pending: true },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Working…" })).toBeDisabled(),
    );
  },
};

/** Until the table arrives the screen says so, and the admin can still start the playoffs. */
export const LoadingTheTable: Story = {
  args: { standings: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Loading the final table…")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Start the playoffs" }),
    ).toBeEnabled();
  },
};
