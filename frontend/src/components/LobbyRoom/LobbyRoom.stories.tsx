import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { fullLobby, twoOwnerLobby } from "../LobbyView/LobbyView.mock";
import { LobbyRoom } from "./LobbyRoom";

const sundayLeague = {
  ...twoOwnerLobby,
  owners: [
    { guestId: "asha", displayName: "Asha", franchiseId: "mi" },
    { guestId: "meera", displayName: "Meera", franchiseId: "csk" },
    { guestId: "dev", displayName: "Dev", franchiseId: null },
    { guestId: "ravi", displayName: "Ravi", franchiseId: null },
  ],
};

const meta = {
  component: LobbyRoom,
  args: {
    lobby: sundayLeague,
    guestId: "ravi",
    pending: false,
    onClaim: fn(),
    onStart: fn(),
    onJoin: fn(),
  },
} satisfies Meta<typeof LobbyRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The viewer is an owner with no franchise. The admin and the viewer are named, and the count reads in words. */
export const Waiting: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("4 of 10 owners joined")).toBeInTheDocument();
    await expect(canvas.getAllByText("Admin").length).toBeGreaterThan(0);
    await expect(canvas.getAllByText("You").length).toBeGreaterThan(0);
    await expect(
      canvas.getByRole("button", { name: "Pick a franchise" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

/** A franchise another owner has locked is disabled and says who holds it. */
export const TakenIsDisabled: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: /Mumbai Indians\. Locked by Asha/ }),
    ).toBeDisabled();
  },
};

/** Picking is only a choice. Locking it calls the API with that franchise. */
export const PickThenLock: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("radio", { name: /Royal Challengers Bengaluru/ }),
    );
    await expect(args.onClaim).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Lock RCB" }));
    await expect(args.onClaim).toHaveBeenCalledWith("rcb");
  },
};

/** The auction can start only once every owner holds a franchise. */
export const StartWaitsForEveryOwner: Story = {
  play: async ({ canvas, args }) => {
    const start = canvas.getByRole("button", { name: "Start the auction" });
    await expect(start).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(start);
    await expect(args.onStart).not.toHaveBeenCalled();
  },
};

/** A guest who has not joined sees the join form in place of the picker. */
export const JoinForm: Story = {
  args: { guestId: "stranger" },
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText("Your name"), "Kabir");
    await userEvent.click(canvas.getByRole("button", { name: "Join lobby" }));
    await expect(args.onJoin).toHaveBeenCalledWith("Kabir");
  },
};

/** Ten owners: nothing is left to join. */
export const Full: Story = {
  args: { lobby: fullLobby, guestId: "stranger" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/This lobby is full/)).toBeInTheDocument();
  },
};
