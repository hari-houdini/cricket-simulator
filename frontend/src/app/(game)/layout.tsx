import * as stylex from "@stylexjs/stylex";
import { Bodoni_Moda, DM_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";

import { Notifier } from "../../components/Notifier/Notifier";

import { focusRing } from "../../shared/const/focus-ring.styles";
import { StadiumBackground } from "../_components/StadiumBackground";
import { styles } from "./layout.styles";

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

/**
 * The stadium shell for the lobby screens, which have not moved to Crossbeam
 * yet. It loads the two stadium fonts (as CSS variables the font tokens read),
 * draws the stadium background, and renders a skip link, the header and primary
 * navigation, the `<main>` landmark and the footer.
 *
 * @param props.children - The page rendered inside `<main>`.
 * @returns The stadium shell.
 */
export default function GameLayout({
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
      className={[
        shellProps.className,
        bodoniModa.variable,
        dmSans.variable,
      ].join(" ")}
    >
      <StadiumBackground />
      <Notifier />
      <a href="#main" {...stylex.props(styles.skipLink)}>
        Skip to content
      </a>
      <header {...stylex.props(styles.header)}>
        <Link href="/" {...stylex.props(styles.brandLink, focusRing.ring)}>
          <span {...stylex.props(styles.brand)}>IPL Cricket Simulator</span>
        </Link>
        <nav aria-label="Primary">
          <ul {...stylex.props(styles.navList)}>
            <li>
              <Link href="/" {...stylex.props(styles.navLink, focusRing.ring)}>
                Home
              </Link>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" {...stylex.props(styles.main)}>
        {children}
      </main>
      <footer {...stylex.props(styles.footer)}>
        <p>A fantasy game. Not affiliated with the Indian Premier League.</p>
      </footer>
    </div>
  );
}
