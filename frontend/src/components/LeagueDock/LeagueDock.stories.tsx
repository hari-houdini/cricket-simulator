import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { twoOwnerLobby } from "../LobbyView/LobbyView.mock";
import { LeagueDock } from "./LeagueDock";

const league = {
  ...twoOwnerLobby,
  phase: "league" as const,
  round: 4,
  skipThreshold: 2,
};

const meta = {
  component: LeagueDock,
  parameters: { layout: "fullscreen" },
  args: {
    lobby: league,
    guestId: "asha",
    substitutionUsed: false,
    leagueComplete: false,
    pending: false,
    activity: [],
    onVote: fn(),
    onSub: fn(),
  },
} satisfies Meta<typeof LeagueDock>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The pill says where the vote and the sub stand, and the tray opens from it. */
export const Closed: Story = {
  play: async ({ canvas }) => {
    const pill = await canvas.findByRole("button", { name: /Skip 0\/2/ });
    await expect(pill).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(canvas.getByText(/Sub ready/)).toBeVisible());
  },
};

/** An owner can vote once, and the tray hands the sub button to the owner. */
export const VoteAndSub: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: /Skip 0\/2/ }),
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: /Vote to skip/ }),
    );
    await expect(args.onVote).toHaveBeenCalledTimes(1);
    await userEvent.click(
      await canvas.findByRole("button", { name: /Make a sub/ }),
    );
    await expect(args.onSub).toHaveBeenCalledTimes(1);
  },
};

/** After a vote the button says so and cannot be pressed, so a vote cannot be taken back. */
export const Voted: Story = {
  args: { lobby: { ...league, skipVoters: ["asha"] } },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: /Skip 1\/2/ }),
    );
    const vote = await canvas.findByRole("button", {
      name: /You voted to skip/,
    });
    await expect(vote).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(vote);
    await expect(args.onVote).not.toHaveBeenCalled();
  },
};

/** While another owner substitutes, play is paused and this owner cannot vote or substitute. */
export const PausedByAnotherOwner: Story = {
  args: {
    lobby: { ...league, simPaused: true, substituting: ["ravi"] },
    activity: [
      {
        id: 1,
        guestId: "ravi",
        text: "Ravi is making a substitution",
        detail: "Play is paused until they lock their XI.",
      },
    ],
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: /Ravi is subbing/ }),
    );
    await expect(
      await canvas.findByRole("button", { name: /Make a sub/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      await canvas.findByText("Ravi is making a substitution."),
    ).toBeInTheDocument();
    await expect(
      await canvas.findByText("Ravi is making a substitution"),
    ).toBeInTheDocument();
  },
};

/** Once the one substitution is made, the button says so for good. */
export const SubstitutionUsed: Story = {
  args: { substitutionUsed: true },
  play: async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: /Sub used/ }),
    );
    await expect(
      await canvas.findByRole("button", { name: /Substitution used/ }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};
