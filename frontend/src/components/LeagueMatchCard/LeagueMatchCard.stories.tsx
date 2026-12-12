import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor } from "storybook/test";

import { twoOwnerLobby } from "../LobbyView/LobbyView.mock";
import { LeagueMatchCard } from "./LeagueMatchCard";

const meta = {
  component: LeagueMatchCard,
  parameters: { layout: "padded" },
  args: {
    fixture: {
      round: 12,
      homeFranchiseId: "csk",
      awayFranchiseId: "mi",
      result: null,
    },
    matchNumber: 24,
    leagueLength: 70,
    status: "live",
    owners: twoOwnerLobby.owners,
    viewerId: "asha",
    manOfTheMatch: null,
  },
} satisfies Meta<typeof LeagueMatchCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A match in play shows the teams and the match number, and nothing about the match. */
export const InPlay: Story = {
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("heading", { name: /Match 24 of 70/ }),
      ).toBeVisible(),
    );
    await waitFor(() => expect(canvas.getByText("In progress")).toBeVisible());
    await expect(canvas.queryByText(/won by/)).toBeNull();
    await expect(canvas.queryByText(/Man of the Match/)).toBeNull();
    await waitFor(() =>
      expect(
        canvas.getByText(/Owners’ match: Asha \(you\) v Ravi/),
      ).toBeVisible(),
    );
  },
};

/** A finished match shows the winner, both scores with overs, and the Man of the Match. */
export const Finished: Story = {
  args: {
    status: "done",
    matchNumber: 23,
    fixture: {
      round: 12,
      homeFranchiseId: "csk",
      awayFranchiseId: "rcb",
      result: {
        homeRuns: 182,
        homeWickets: 6,
        awayRuns: 170,
        awayWickets: 8,
        homeLegalBalls: 120,
        awayLegalBalls: 120,
        winnerFranchiseId: "csk",
      },
    },
    owners: [{ guestId: "asha", displayName: "Asha", franchiseId: "csk" }],
    manOfTheMatch: {
      round: 12,
      homeFranchiseId: "csk",
      awayFranchiseId: "rcb",
      playerId: "p1",
      name: "Ruturaj Gaikwad",
      franchiseId: "csk",
    },
  },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByText("CSK won by 12 runs")).toBeVisible(),
    );
    await waitFor(() => expect(canvas.getByText("182/6")).toBeVisible());
    await waitFor(() => expect(canvas.getByText("170/8")).toBeVisible());
    await expect(canvas.getByText("Ruturaj Gaikwad")).toBeVisible();
  },
};

/** A chase that ends early shows the overs it took. */
export const ChaseWithEarlyFinish: Story = {
  args: {
    ...Finished.args,
    fixture: {
      round: 12,
      homeFranchiseId: "csk",
      awayFranchiseId: "rcb",
      result: {
        homeRuns: 150,
        homeWickets: 7,
        awayRuns: 151,
        awayWickets: 3,
        homeLegalBalls: 120,
        awayLegalBalls: 106,
        winnerFranchiseId: "rcb",
      },
    },
  },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText("(17.4 ov)")).toBeVisible());
  },
};
