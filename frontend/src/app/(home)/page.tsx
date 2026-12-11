import * as stylex from "@stylexjs/stylex";
import Link from "next/link";

import { LobbyEntry } from "../../components/LobbyEntry/LobbyEntry";
import { styles } from "./page.styles";

/** The four stages of a season, shown in the footer. */
const SEASON_STEPS = ["Auction", "League", "Playoffs", "Awards"] as const;

/**
 * The home page, in the Crossbeam style: a floodlit cricket ground at night,
 * with the lobby card over it. The headline and lede are server-rendered; the
 * card, its scene and the field caption come from {@link LobbyEntry}.
 *
 * The headline and lede are marked `data-pool-floor`, so the light pool stays
 * below them, and each sits on a faint shade, so a passing beam never costs
 * them contrast. On phones the lede and caption move below the card, so the
 * form is in the first screen; neither is interactive, so focus order is
 * unchanged.
 *
 * @returns The home page.
 */
export default function Home() {
  return (
    <>
      <a href="#lobby" {...stylex.props(styles.skipLink)}>
        Skip to the lobby forms
      </a>
      <header {...stylex.props(styles.masthead)}>
        <nav aria-label="Primary">
          <Link href="/" aria-current="page" {...stylex.props(styles.wordmark)}>
            IPL Cricket Simulator
          </Link>
        </nav>
      </header>

      <main id="main" {...stylex.props(styles.main)}>
        <div data-pool-floor {...stylex.props(styles.shade, styles.intro)}>
          <h1 {...stylex.props(styles.headline)}>
            Set your field. Run your franchise.
          </h1>
        </div>
        <p data-pool-floor {...stylex.props(styles.shade, styles.lede)}>
          Start a lobby for your friends, or join one with its code. Each owner
          bids for 15 players from a ₹100cr purse, picks a starting XI and plays
          out a full season.
        </p>
        <LobbyEntry />
      </main>

      <footer {...stylex.props(styles.footer)}>
        <ol aria-label="How a season runs" {...stylex.props(styles.season)}>
          {SEASON_STEPS.map((step, index) => (
            <li key={step} {...stylex.props(styles.step)}>
              <span aria-hidden="true" {...stylex.props(styles.stepNumber)}>
                {String(index + 1).padStart(2, "0")}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <p {...stylex.props(styles.disclaimer)}>
          A fantasy game. Not affiliated with the Indian Premier League.
        </p>
      </footer>
    </>
  );
}
