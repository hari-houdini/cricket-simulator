import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";

import { LobbyEntry } from "./LobbyEntry";

const meta = {
  component: LobbyEntry,
  parameters: {
    // The form calls useRouter, which needs the App Router context in Storybook.
    nextjs: { appDirectory: true },
  },
} satisfies Meta<typeof LobbyEntry>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens on create. Only the create form is shown; the join form is hidden until its tab is chosen. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tab", { name: "Create lobby" }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(
      canvas.getByRole("heading", { name: "Create a lobby" }),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("heading", { name: "Join a lobby" }),
    ).not.toBeInTheDocument();
  },
};

/** An empty submit marks both fields and moves focus to the first. */
export const MissingFields: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Create lobby" }));
    const lobbyName = canvas.getByLabelText("Lobby name");
    await expect(lobbyName).toHaveAttribute("aria-invalid", "true");
    await expect(lobbyName).toHaveFocus();
    await expect(
      canvas.getByText("Enter a name for the lobby."),
    ).toBeInTheDocument();
  },
};

/** A code no lobby uses is raised as an alert in the pitch report, marked on the code field, and the typed values stay. */
export const UnknownCode: Story = {
  play: async ({ canvas }) => {
    // The prompt under the create form switches and focuses the code field.
    await userEvent.click(canvas.getByRole("button", { name: "Join a lobby" }));
    const joinForm = within(canvas.getByRole("form", { name: "Join a lobby" }));
    await userEvent.keyboard("zz-zzzz");
    await userEvent.type(joinForm.getByLabelText("Your name"), "Ravi");
    await userEvent.click(joinForm.getByRole("button", { name: "Join lobby" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "No lobby has that code. Check the code and try again.",
    );
    await expect(
      joinForm.getByText("No lobby uses this code."),
    ).toBeInTheDocument();
    const code = joinForm.getByLabelText("Lobby code");
    await expect(code).toHaveValue("ZZZZZZ");
    await expect(code).toHaveAttribute("aria-invalid", "true");
  },
};
