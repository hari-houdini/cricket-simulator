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
    onProceed: fn(),
  },
} satisfies Meta<typeof AuctionEnded>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The screen names the result, shows the owner's numbers, and its one button opens XI selection. */
export const Default: Story = {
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
