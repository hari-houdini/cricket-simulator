import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { PitchReport } from "./PitchReport";

const meta = {
  component: PitchReport,
  args: {
    notice: {
      tone: "error",
      title: "Couldn’t join the lobby",
      message: "No lobby has that code. Check the code and try again.",
    },
    onDismiss: () => {},
  },
} satisfies Meta<typeof PitchReport>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An error goes into the assertive region, so a screen reader reads it at once. */
export const Failed: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Couldn’t join the lobby",
    );
    await expect(
      canvas.getByRole("button", { name: "Dismiss: Couldn’t join the lobby" }),
    ).toBeInTheDocument();
  },
};

/** Warnings, info and success go into the polite region. */
export const Warning: Story = {
  args: {
    notice: {
      tone: "warning",
      title: "One franchise left",
      message: "Nine of ten franchises have owners.",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "One franchise left",
    );
  },
};

/** Progress has no dismiss button: it ends when the request does. */
export const Progress: Story = {
  render: () => (
    <PitchReport notice={{ tone: "info", title: "Joining lobby…" }} />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

/** Success. */
export const Success: Story = {
  args: {
    notice: {
      tone: "success",
      title: "You joined “Sunday League”",
      message: "Opening it now.",
    },
  },
};
