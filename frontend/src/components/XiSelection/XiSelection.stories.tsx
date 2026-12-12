import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  draftSquad,
  legalXi,
  lockedSquad,
} from "../SquadPicker/SquadPicker.mock";
import { XiSelection } from "./XiSelection";

const meta = {
  component: XiSelection,
  parameters: { layout: "fullscreen" },
  args: {
    squad: draftSquad,
    pending: false,
    error: null,
    onLock: fn(),
    seed: "STORY:guest",
  },
} satisfies Meta<typeof XiSelection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An empty XI: the lock is off and says what is missing, and the squad opens in a drawer. */
export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Lock XI" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByText("Pick 11 more players.")).toBeVisible();
    await expect(canvas.getByRole("timer")).toHaveTextContent("2:00");
  },
};

/** The squad drawer opens from the button, adds a player to the order, and returns focus. */
export const AddingFromTheDrawer: Story = {
  play: async ({ canvas }) => {
    const open = canvas.getByRole("button", { name: /Open squad/ });
    await userEvent.click(open);
    const drawer = within(await within(document.body).findByRole("dialog"));
    await userEvent.click(
      drawer.getAllByRole("button", { name: /^Add / })[0] as HTMLElement,
    );
    await userEvent.click(
      drawer.getByRole("button", { name: "Close", hidden: false }),
    );
    await waitFor(() =>
      expect(canvas.getByText(/Batting order · 1\/11/)).toBeVisible(),
    );
  },
};

/** A saved XI shows locked and read-only. */
export const Locked: Story = {
  args: { squad: lockedSquad },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByText("Your XI is locked.")).toBeVisible(),
    );
    await expect(
      canvas.queryByRole("button", { name: /Open squad/ }),
    ).toBeNull();
    await expect(legalXi.playerIds).toHaveLength(11);
  },
};

/** A refused lock keeps the screen and shows the reason. */
export const Refused: Story = {
  args: { error: "The XI needs at least 3 batters." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "at least 3 batters",
    );
  },
};

/** Picking up a tile with Space and moving it with an arrow reorders the batting order and says so. */
export const ReorderingByKeyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Open squad/ }));
    const drawer = within(await within(document.body).findByRole("dialog"));
    for (let index = 0; index < 2; index += 1) {
      await userEvent.click(
        drawer.getAllByRole("button", { name: /^Add / })[0] as HTMLElement,
      );
    }
    await userEvent.click(drawer.getByRole("button", { name: "Close" }));
    const grip = await waitFor(() => {
      const found = canvas.getAllByRole("button", { name: /^Move / });
      expect(found).toHaveLength(2);
      return found[0] as HTMLElement;
    });
    const firstName =
      grip
        .getAttribute("aria-label")
        ?.replace(/^Move (.*)\. Batting.*$/, "$1") ?? "";
    grip.focus();
    await userEvent.keyboard(" ");
    await expect(grip).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent(
        `${firstName} moved to batting position 2 of 2.`,
      ),
    );
    await userEvent.keyboard("{Escape}");
    await expect(grip).toHaveAttribute("aria-pressed", "false");
  },
};
