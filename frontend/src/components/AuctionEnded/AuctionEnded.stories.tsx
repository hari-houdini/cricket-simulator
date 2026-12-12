import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { AuctionEnded } from "./AuctionEnded";

const meta = {
  component: AuctionEnded,
  parameters: { layout: "fullscreen" },
  args: {
    lobbyName: "Sunday Super Kings",
    code: "QX7R2K",
    squadSize: 15,
    spentLakhs: 9240,
    purseLakhs: 760,
    owners: 3,
    isAdmin: true,
    adminName: "Asha",
    pending: false,
    onProceed: fn(),
  },
} satisfies Meta<typeof AuctionEnded>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The admin sees the one button that opens XI selection for the lobby. */
export const Admin: Story = {
  play: async ({ canvas, args }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("heading", { name: "The auction is over" }),
      ).toBeVisible(),
    );
    await waitFor(() => expect(canvas.getByText("₹92.40cr")).toBeVisible());
    await userEvent.click(
      canvas.getByRole("button", { name: "Pick your Playing XI" }),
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
        canvas.getByText("Waiting for Asha to open XI selection"),
      ).toBeVisible(),
    );
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

/** While the admin's request is in flight the button reads as busy and cannot be pressed again. */
export const Opening: Story = {
  args: { pending: true },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Working…" })).toBeDisabled(),
    );
  },
};
