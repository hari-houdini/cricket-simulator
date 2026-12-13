import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor, within } from "storybook/test";

import { FinalTable } from "./FinalTable";
import { finalStandings } from "./FinalTable.mock";

const owners = [
  { guestId: "asha", displayName: "Asha", franchiseId: "mi" },
  { guestId: "ravi", displayName: "Ravi", franchiseId: "rcb" },
  { guestId: "meera", displayName: "Meera", franchiseId: "csk" },
  { guestId: "dev", displayName: "Dev", franchiseId: "kkr" },
];

const meta = {
  component: FinalTable,
  args: { standings: finalStandings, owners, viewerId: "asha" },
} satisfies Meta<typeof FinalTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every figure is on screen, NRR included, and the viewer's team says "you". */
export const Table: Story = {
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("heading", { name: "Final table" }),
      ).toBeVisible(),
    );
    // Ten franchises and the playoff line.
    await expect(canvas.getAllByRole("listitem")).toHaveLength(11);
    await waitFor(() => expect(canvas.getByText("Asha (you)")).toBeVisible());
    await waitFor(() => expect(canvas.getByText("+0.824")).toBeVisible());
  },
};

/** Through or out is said in words, so it does not rest on colour or motion. */
export const SaysWhoIsThrough: Story = {
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("listitem");
    const first = within(rows[0] as HTMLElement);
    await expect(first.getByText("Through")).toBeInTheDocument();
    const sixth = within(rows[6] as HTMLElement);
    await expect(sixth.getByText("Out")).toBeInTheDocument();
    await expect(
      canvas.getByText(/the top 4 teams go through/),
    ).toBeInTheDocument();
  },
};
