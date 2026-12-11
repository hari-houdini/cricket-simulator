import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, userEvent, waitFor } from "storybook/test";

import { DEBUG_SCENARIOS } from "../../../services/debug-scenarios/debug-scenarios";
import { DebugPanel } from "./DebugPanel";

const meta = {
  component: DebugPanel,
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true } },
} satisfies Meta<typeof DebugPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Closed, only the launcher shows. Opening it lists every scenario with its description. */
export const Opens: Story = {
  play: async ({ canvas }) => {
    const launcher = canvas.getByRole("button", { name: "Debug" });
    await expect(launcher).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(launcher);
    await expect(launcher).toHaveAttribute("aria-expanded", "true");
    for (const scenario of DEBUG_SCENARIOS) {
      await expect(
        canvas.getByRole("button", { name: new RegExp(scenario.title) }),
      ).toBeInTheDocument();
    }
  },
};

/** Escape closes the panel. */
export const EscapeCloses: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Debug" }));
    await expect(
      canvas.getByRole("region", { name: "Debug panel" }),
    ).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect(
      canvas.queryByRole("region", { name: "Debug panel" }),
    ).not.toBeInTheDocument();
  },
};

/** Picking a scenario builds the lobby on the mock API and announces it. */
export const JumpsToAState: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Debug" }));
    const pick = canvas.getByRole("button", { name: /Team picker/ });
    await waitFor(() => expect(pick).toBeEnabled());
    await userEvent.click(pick);
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent(
        "Opened “Team picker”.",
      ),
    );
  },
};

/** The slider starts at 100% (blur only) and writes the glass scale to the root. */
export const GlassTransparency: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Debug" }));
    const slider = canvas.getByRole("slider", {
      name: /Frosted glass transparency/,
    });
    await expect(slider).toHaveValue("100");
    fireEvent.change(slider, { target: { value: "60" } });
    await expect(
      document.documentElement.style.getPropertyValue("--glass-k"),
    ).toBe("0.4");
    await expect(slider).toHaveAttribute(
      "aria-valuetext",
      "60 percent transparent",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    document.documentElement.style.removeProperty("--glass-k");
  },
};
