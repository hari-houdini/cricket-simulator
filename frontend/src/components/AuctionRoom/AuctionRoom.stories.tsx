import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, userEvent, within } from "storybook/test";

import { SQUAD_SIZE } from "../../shared/const/auction.const";
import { AuctionRoom } from "./AuctionRoom";
import {
  axar,
  bumrah,
  lockedAuction,
  ROOM_NOW,
  roomAuction,
  roomOwners,
  roomUpcoming,
} from "./AuctionRoom.mock";

const meta = {
  component: AuctionRoom,
  args: {
    lobbyName: "Sunday League",
    owners: roomOwners,
    auction: roomAuction(),
    guestId: "ravi",
    now: ROOM_NOW,
    pending: false,
    announcement: "",
    upcoming: roomUpcoming,
    onNeedUpcoming: fn(),
    onBid: fn(),
  },
} satisfies Meta<typeof AuctionRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A rival leads. The bid button offers the next step and bidding calls the handler. */
export const RivalLeads: Story = {
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Sunday League" }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Bid ₹4.00cr" }));
    await expect(args.onBid).toHaveBeenCalledWith(400);
  },
};

/** The Sold tile opens a drawer listing each player with the buyer's team and the sold price. */
export const SoldDrawer: Story = {
  play: async ({ canvas }) => {
    const tile = canvas.getByRole("button", { name: /Sold/ });
    await expect(tile).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(tile);
    await expect(tile).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Sold" });
    const rows = within(dialog).getAllByRole("listitem");
    await expect(rows).toHaveLength(3);
    // Newest first: Axar to Ravi, then Pant to Meera, then Bumrah to Asha.
    await expect(rows[0]).toHaveTextContent("Axar Patel");
    await expect(rows[0]).toHaveTextContent("Ravi · RCB");
    await expect(rows[0]).toHaveTextContent("₹1.50cr");
    await expect(rows[2]).toHaveTextContent("Jasprit Bumrah");
    await expect(rows[2]).toHaveTextContent("Asha · MI");
    await expect(rows[2]).toHaveTextContent("₹8.00cr");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Close" }),
    );
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(tile).toHaveFocus();
  },
};

/** The Unsold tile lists each player with the base price. */
export const UnsoldDrawer: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Unsold/ }));
    const dialog = screen.getByRole("dialog", { name: "Unsold" });
    await expect(dialog).toHaveTextContent("Dhruv Jurel");
    await expect(dialog).toHaveTextContent("Wicket-keeper");
    await expect(dialog).toHaveTextContent("₹30L");
  },
};

/** The Left tile asks for the players, and lists them with base prices once they arrive. */
export const LeftDrawer: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Left/ }));
    await expect(args.onNeedUpcoming).toHaveBeenCalled();
    const dialog = screen.getByRole("dialog", { name: "Left to come" });
    await expect(dialog).toHaveTextContent("Shubman Gill");
    await expect(dialog).toHaveTextContent("₹2.00cr");
  },
};

/** While the players load, the Left drawer says so. */
export const LeftDrawerLoading: Story = {
  args: { upcoming: null },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Left/ }));
    await expect(
      screen.getByText("Loading the players to come…"),
    ).toBeInTheDocument();
  },
};

/** An owner opens a drawer with their squad, each player's role, and the price paid. */
export const OwnerDrawer: Story = {
  play: async ({ canvas }) => {
    const owner = canvas.getByRole("button", { name: /Meera/ });
    await expect(owner).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(owner);
    const dialog = screen.getByRole("dialog", { name: "Meera’s squad" });
    await expect(dialog).toHaveTextContent("Rishabh Pant");
    await expect(dialog).toHaveTextContent("Wicket-keeper");
    await expect(dialog).toHaveTextContent("₹7.00cr");
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(owner).toHaveFocus();
  },
};

/** An owner who has bought nobody says so. */
export const OwnerWithNoSquad: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Dev/ }));
    await expect(
      screen.getByText("Dev has not bought anyone yet."),
    ).toBeInTheDocument();
  },
};

/** The viewer holds the high bid, so the button is off and says so. */
export const YouLead: Story = {
  args: {
    auction: roomAuction({
      lot: {
        player: bumrah,
        highBid: { guestId: "ravi", displayName: "Ravi", amountLakhs: 350 },
        minimumBidLakhs: 400,
        endsAt: ROOM_NOW + 3_000,
      },
    }),
  },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "You lead at ₹3.50cr" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(button);
    await expect(args.onBid).not.toHaveBeenCalled();
  },
};

/** The next bid is over the viewer's purse, and the reason is shown. */
export const CantAfford: Story = {
  args: {
    auction: roomAuction({
      purses: [
        {
          guestId: "asha",
          displayName: "Asha",
          purseLakhs: 9200,
          squad: [bumrah],
        },
        {
          guestId: "ravi",
          displayName: "Ravi",
          purseLakhs: 350,
          squad: [axar],
        },
        { guestId: "meera", displayName: "Meera", purseLakhs: 9300, squad: [] },
        { guestId: "dev", displayName: "Dev", purseLakhs: 10000, squad: [] },
      ],
    }),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Bid ₹4.00cr" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByText("Priced out of this lot"),
    ).toBeInTheDocument();
  },
};

/** A full squad puts the viewer out of the auction. */
export const SquadFull: Story = {
  args: {
    auction: roomAuction({
      purses: [
        {
          guestId: "asha",
          displayName: "Asha",
          purseLakhs: 9200,
          squad: [bumrah],
        },
        {
          guestId: "ravi",
          displayName: "Ravi",
          purseLakhs: 3100,
          squad: Array.from({ length: SQUAD_SIZE }, () => axar),
        },
        { guestId: "meera", displayName: "Meera", purseLakhs: 9300, squad: [] },
        { guestId: "dev", displayName: "Dev", purseLakhs: 10000, squad: [] },
      ],
    }),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("You are out of this auction"),
    ).toBeInTheDocument();
    await expect(canvas.getByText(/Your squad is full/)).toBeInTheDocument();
    await expect(
      canvas.queryByRole("button", { name: /^Bid ₹/ }),
    ).not.toBeInTheDocument();
  },
};

/** A spent purse puts the viewer out, with the reason. */
export const PurseSpent: Story = {
  args: {
    auction: roomAuction({
      purses: [
        {
          guestId: "asha",
          displayName: "Asha",
          purseLakhs: 9200,
          squad: [bumrah],
        },
        { guestId: "ravi", displayName: "Ravi", purseLakhs: 20, squad: [axar] },
        { guestId: "meera", displayName: "Meera", purseLakhs: 9300, squad: [] },
        { guestId: "dev", displayName: "Dev", purseLakhs: 10000, squad: [] },
      ],
    }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Your purse is spent/)).toBeInTheDocument();
  },
};

/** The timer says "Closing" in words for the last two seconds. */
export const Closing: Story = {
  args: {
    auction: roomAuction({
      lot: {
        player: bumrah,
        highBid: null,
        minimumBidLakhs: 200,
        endsAt: ROOM_NOW + 1_500,
      },
    }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Closing")).toBeInTheDocument();
    await expect(canvas.getByText("No bids yet")).toBeInTheDocument();
  },
};

/** The bid log is closed until asked for. It takes focus, closes on Escape, and returns focus. */
export const BidLog: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: /Bid log/ });
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Bid log" });
    await expect(dialog).toHaveTextContent("Rishabh Pant");
    await expect(dialog).toHaveTextContent("₹7.00cr");
    await expect(
      within(dialog).getByRole("heading", { name: "Bid log" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
  },
};

/** Once every lot is settled the lot gives way to the completion card. */
export const Complete: Story = {
  args: {
    auction: roomAuction({ status: "complete", lot: null, remaining: 0 }),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "The auction is over" }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByText("Squad 1 of 15").length).toBeGreaterThan(
      0,
    );
  },
};

/**
 * The Batter on the block is locked for Ravi: no flex slot is left and Batter
 * is at its minimum. The button says so, the reason names what the places left
 * are kept for, and the link opens the squad rules.
 */
export const LockedPlayer: Story = {
  args: { auction: lockedAuction(), onOpenRules: fn() },
  play: async ({ canvas, args }) => {
    const bid = canvas.getByRole("button", {
      name: /Locked · Batter slots full/,
    });
    await expect(bid).toHaveAttribute("aria-disabled", "true");
    await expect(bid).toHaveAccessibleDescription(/Locked for you/);
    await expect(
      canvas.getByText(/kept for 1 Wicket-keeper and 1 All-rounder/),
    ).toBeInTheDocument();
    await userEvent.click(bid);
    await expect(args.onBid).not.toHaveBeenCalled();
    await userEvent.click(
      canvas.getByRole("button", { name: "See the squad rules" }),
    );
    await expect(args.onOpenRules).toHaveBeenCalledTimes(1);
  },
};

/** An owner's drawer shows their squad against the rules: roles, flex slots and the three zones. */
export const OwnerDrawerRules: Story = {
  args: { auction: lockedAuction() },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Ravi/ }));
    const dialog = screen.getByRole("dialog", { name: "Ravi’s squad" });
    await expect(
      within(dialog).getByRole("heading", { name: "Roles and flex slots" }),
    ).toBeInTheDocument();
    await expect(dialog).toHaveTextContent("Batter3 of 3 · Locked");
    await expect(dialog).toHaveTextContent("4 of 4 used · 0 left");
    await expect(dialog).toHaveTextContent("Overseas 5 of at most 6 · 1 left");
    await expect(dialog).toHaveTextContent(
      "Indian capped4 of 5 to 6 · needs 1 more",
    );
  },
};
