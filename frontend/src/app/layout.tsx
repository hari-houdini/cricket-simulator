import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";

import "./globals.css";
import { AppProviders } from "./AppProviders";
import { styles } from "./layout.styles";

/**
 * Document head metadata: the title and description used by the browser tab,
 * search results and link previews.
 */
export const metadata: Metadata = {
  title: "IPL Cricket Simulator",
  description:
    "A fantasy IPL season with friends: bid in a live auction, then play the league and playoffs.",
};

/**
 * Root layout. Applies the dark-only document styles and the providers every
 * route shares. The guest session and the game API live here, above the route
 * groups, so moving from the home page into a lobby keeps the same session
 * and, in mock mode, the same in-memory lobbies.
 *
 * Each route group brings its own shell and fonts: `(home)` is the Crossbeam
 * home page, and `(game)` is the stadium shell the lobby screens still use.
 * Loading the fonts per group keeps each page to two font families.
 *
 * @param props.children - The route group's layout.
 * @returns The `<html>` document shell.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" {...stylex.props(styles.root)}>
      <body {...stylex.props(styles.body)}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
