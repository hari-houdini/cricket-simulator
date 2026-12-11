import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { BailsOffArt, ErrorScreen, ScoreboardArt } from "./ErrorScreen";

const meta = {
  component: ErrorScreen,
  args: {
    art: <ScoreboardArt digits="404" />,
    label: "Not found",
    title: "Page not found",
    message:
      "We couldn’t find that page. It may have moved, or the link may be wrong.",
  },
} satisfies Meta<typeof ErrorScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A missing page. Retrying cannot help, so the only action is the way home. */
export const NotFound: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "Back to home" }),
    ).toHaveAttribute("href", "/");
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

/** A failure on our side. Try again comes first, and runs the retry. */
export const SomethingWentWrong: Story = {
  args: {
    art: <ScoreboardArt digits="500" />,
    label: "Error",
    title: "Something went wrong",
    message: "That didn’t work on our side. Try again, or head back home.",
    failure: true,
    onRetry: fn(),
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
    await expect(
      canvas.getByRole("link", { name: "Back to home" }),
    ).toBeInTheDocument();
  },
};

/** A lobby code that matches no lobby: the bails come off, and the code is read letter by letter. */
export const NoLobbyForCode: Story = {
  args: {
    art: <BailsOffArt />,
    title: "No lobby has this code",
    message:
      "Check the code with the owner who shared it, or start a lobby of your own.",
    code: "QX7R2K",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Q X 7 R 2 K")).toBeInTheDocument();
  },
};
