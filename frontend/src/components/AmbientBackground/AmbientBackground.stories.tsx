import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { DotMatrix } from "./DotMatrix";
import { FieldPlan } from "./FieldPlan";

const meta = {
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The dot matrix is decorative: hidden from assistive technology, with no focusable content. */
export const Dots: Story = {
  render: () => (
    <div
      style={{
        isolation: "isolate",
        minHeight: "100vh",
        background: "#07110e",
      }}
    >
      <DotMatrix />
      <p style={{ color: "#eef0f3", padding: 24 }}>Content above the dots.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const layer = canvasElement.querySelector('[aria-hidden="true"]');
    await expect(layer).not.toBeNull();
    await expect(layer?.querySelector("a, button, [tabindex]")).toBeNull();
  },
};

/** The field plan is decorative too, and draws eleven fielders. */
export const Field: Story = {
  render: () => (
    <div
      style={{
        isolation: "isolate",
        minHeight: "100vh",
        background: "#07110e",
      }}
    >
      <FieldPlan />
      <p style={{ color: "#eef0f3", padding: 24 }}>Content above the field.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const layer = canvasElement.querySelector('div[aria-hidden="true"]');
    await expect(layer).not.toBeNull();
    // Boundary, circle, pitch and creases are lines; the rest are fielders.
    await expect(layer?.querySelectorAll("circle").length).toBe(13);
  },
};
