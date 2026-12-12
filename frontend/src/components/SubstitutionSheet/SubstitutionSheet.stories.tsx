import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";

import { SubstitutionSheet } from "./SubstitutionSheet";
import { substitutionSquad } from "./SubstitutionSheet.mock";

const meta = {
  component: SubstitutionSheet,
  parameters: { layout: "fullscreen" },
  args: {
    squad: substitutionSquad,
    round: 4,
    opener: null,
    pending: false,
    seconds: 90,
    onConfirm: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof SubstitutionSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick one out and one in, then lock the new XI in a second step. */
export const SwapAndLock: Story = {
  play: async ({ args }) => {
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(
      await screen.findByRole("button", { name: /Lock my XI/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      await screen.findByRole("button", { name: /Player P1,? .*C/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(
      await screen.findByRole("button", { name: /Player P9/ }),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: /Player P12/ }),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Lock my XI" }),
    );
    await expect(await screen.findByText("Lock this XI?")).toBeVisible();
    await userEvent.click(
      await screen.findByRole("button", { name: "Yes, lock my XI" }),
    );
    await expect(args.onConfirm).toHaveBeenCalledWith("p9", "p12");
  },
};

/** A swap that would break an XI rule is named and cannot be picked. */
export const RuleBroken: Story = {
  play: async () => {
    await userEvent.click(
      await screen.findByRole("button", { name: /Player P4/ }),
    );
    const bench = await screen.findByRole("button", { name: /Player P12/ });
    await waitFor(() => expect(bench).toHaveAttribute("aria-disabled", "true"));
    await expect(
      (await screen.findAllByText(/illegal XI/)).length,
    ).toBeGreaterThan(0);
  },
};

/** Cancelling leaves the substitution unused. */
export const Cancel: Story = {
  play: async ({ args }) => {
    await userEvent.click(
      await screen.findByRole("button", { name: "Cancel" }),
    );
    await expect(args.onCancel).toHaveBeenCalled();
  },
};
