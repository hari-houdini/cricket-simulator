import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import type { ReactNode } from "react";
import { FieldPlan } from "../../components/AmbientBackground/FieldPlan";
import { styles } from "./ErrorShell.styles";
import { errorDisplay, errorText } from "./error-fonts";

/**
 * The shell around an app-wide error page. The root layout has no page shell of
 * its own, so this brings the Crossbeam fonts and ground, the field-plan background, a masthead with the
 * way home, and the `<main>` landmark.
 *
 * @param props.children - The error screen.
 * @returns The shell.
 */
export function ErrorShell({ children }: { readonly children: ReactNode }) {
  // `stylex.props` returns its own `className`, so merge it with the font
  // variables instead of spreading over them, which would drop the fonts.
  const shellProps = stylex.props(styles.shell);
  return (
    <div
      {...shellProps}
      className={[
        shellProps.className,
        errorDisplay.variable,
        errorText.variable,
      ].join(" ")}
    >
      <FieldPlan />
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
    </div>
  );
}
