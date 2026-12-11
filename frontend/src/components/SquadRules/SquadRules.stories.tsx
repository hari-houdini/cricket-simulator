import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";

import { lockedSquad } from "../AuctionRoom/AuctionRoom.mock";
import { SquadProgress } from "./SquadProgress";
import { SquadRulesButton } from "./SquadRulesButton";

const meta = {
  component: SquadRulesButton,
  args: {
    squad: lockedSquad,
    opener: null,
    onOpen: () => undefined,
    onClose: () => undefined,
  },
  render: (args) => {
    const [opener, setOpener] = useState<HTMLElement | null>(null);
    return (
      <SquadRulesButton
        {...args}
        opener={opener}
        onOpen={setOpener}
        onClose={() => setOpener(null)}
      />
    );
  },
} satisfies Meta<typeof SquadRulesButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The floating button opens the rules and the viewer's squad. Escape closes it and focus returns. */
export const OpensTheRules: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /Squad rules · 13\/15/ });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    const dialog = screen.getByRole("dialog", { name: "Squad rules" });
    await expect(dialog).toHaveTextContent("11 places by role.");
    await expect(dialog).toHaveTextContent("At most 6 overseas players.");
    await expect(dialog).toHaveTextContent("5 to 6 Indian capped players");
    await expect(within(dialog).getByText("Open places")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(button).toHaveFocus();
  },
};

/** Before the auction the squad is empty, and the button says 0 of 15. */
export const NoSquadYet: Story = {
  args: { squad: [] },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Squad rules · 0\/15/ }),
    );
    const dialog = screen.getByRole("dialog", { name: "Squad rules" });
    await expect(dialog).toHaveTextContent("Batter0 of 3 · Needs 3");
    await expect(dialog).toHaveTextContent("0 of 4 used · 4 left");
  },
};

/** The overseas cap reached: the open zone is full and says it is locked. */
export const OverseasAtCap: Story = {
  render: () => (
    <SquadProgress
      squad={Array.from({ length: 6 }, () => ({
        role: "bowler" as const,
        category: "capped" as const,
        overseas: true,
      }))}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Overseas 6 of at most 6 · at the cap, locked/),
    ).toBeInTheDocument();
  },
};
