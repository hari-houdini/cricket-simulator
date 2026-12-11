/**
 * The id of the connection notice. A fixed id lets the notice be replaced or
 * dismissed without holding a reference to it, so a second failed read does not
 * stack a copy.
 */
export const CONNECTION_NOTICE_ID = "connection";

/** How long a notice that is not an error stays, in ms. The scoreboard's bar drains over it. */
export const NOTICE_LIFE_MS = 6000;

/** The scoreboard's width. Sonner shrinks it to the screen on phones. */
export const NOTICE_WIDTH = "30rem";
