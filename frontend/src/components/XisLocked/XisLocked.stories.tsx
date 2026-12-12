import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { XisLocked } from "./XisLocked";

const meta = {
  component: XisLocked,
  parameters: { layout: "fullscreen" },
  args: {
    lobbyName: "Sunday Super Kings",
    code: "QX7R2K",
    locked: 3,
    owners: 3,
    isAdmin: true,
    adminName: "Asha",
    pending: false,
    onProceed: fn(),
  },
} satisfies Meta<typeof XisLocked>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The admin sees the one button that starts the season for the lobby. */
export const Admin: Story = {
  play: async ({ canvas, args }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("heading", { name: "Every XI is locked" }),
      ).toBeVisible(),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Start the season" }),
    );
    await expect(args.onProceed).toHaveBeenCalledTimes(1);
  },
};

/** Every other owner has no button, and is told who they are waiting for. */
export const WaitingForTheAdmin: Story = {
  args: { isAdmin: false },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByText("Waiting for Asha to start the season"),
      ).toBeVisible(),
    );
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};
