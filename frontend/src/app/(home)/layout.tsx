import * as stylex from "@stylexjs/stylex";
import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import type { ReactNode } from "react";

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
 * The Crossbeam shell for the home page. It loads Red Hat Display and Red Hat
 * Text as CSS variables that the `crossbeam` font tokens read, and sets the
 * night-ground backdrop. The page draws its own masthead, main and footer,
 * since the floodlit scene runs behind all three.
 *
 * @param props.children - The home page.
 * @returns The Crossbeam shell.
 */
export default function HomeLayout({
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
        redHatDisplay.variable,
        redHatText.variable,
      ].join(" ")}
    >
      <DotMatrix />
      {children}
      <Notifier />
    </div>
  );
}
