import * as stylex from "@stylexjs/stylex";
import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { DotMatrix } from "../../components/AmbientBackground/DotMatrix";
import { Notifier } from "../../components/Notifier/Notifier";

import { styles } from "./layout.styles";

const redHatDisplay = Red_Hat_Display({
  variable: "--font-red-hat-display",
  subsets: ["latin"],
});

const redHatText = Red_Hat_Text({
  variable: "--font-red-hat-text",
  subsets: ["latin"],
});

/**
 * The later lobby screens (auction, squad, season) still read the stadium font
 * variables. Pointing them at Red Hat keeps those screens in the Crossbeam
 * type while they wait for their own redesign, and loads no extra font.
 */
const legacyFonts = {
  "--font-bodoni-moda": "var(--font-red-hat-display)",
  "--font-dm-sans": "var(--font-red-hat-text)",
} as CSSProperties;

/**
 * The Crossbeam shell for the lobby route: skip link, masthead with the
 * primary navigation, `<main>`, and a thin footer. The lobby room draws its
 * own scene inside `<main>`.
 *
 * @param props.children - The lobby page.
 * @returns The Crossbeam lobby shell.
 */
export default function LobbyLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  // `stylex.props` returns its own `className`, so merge it with the font
  // variables instead of spreading over them, which would drop the fonts.
  const shellProps = stylex.props(styles.shell);
  return (
    <div
      {...shellProps}
      style={legacyFonts}
      className={[
        shellProps.className,
        redHatDisplay.variable,
        redHatText.variable,
      ].join(" ")}
    >
      <DotMatrix />
      <a href="#main" {...stylex.props(styles.skipLink)}>
        Skip to the lobby
      </a>
      <header {...stylex.props(styles.masthead)}>
        <nav aria-label="Primary">
          <Link href="/" {...stylex.props(styles.wordmark)}>
            IPL Cricket Simulator
          </Link>
        </nav>
      </header>
      <main id="main" {...stylex.props(styles.main)}>
        {children}
      </main>
      <footer {...stylex.props(styles.footer)}>
        A fantasy game. Not affiliated with the Indian Premier League.
      </footer>
      <Notifier />
    </div>
  );
}
