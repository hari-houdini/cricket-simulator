import * as stylex from "@stylexjs/stylex";

import {
  XI_FLEX_SLOTS,
  XI_MAX_OVERSEAS,
  XI_MIN_UNCAPPED,
} from "../../shared/const/squad.const";
import type { XiProgress } from "../../shared/utils/xi-composition";
import { PLAYER_ROLE_LABELS_PLURAL } from "./XiSelection.const";
import { styles } from "./XiSelection.styles";

/** The props for {@link XiRules}. */
type XiRulesProps = {
  /** How the XI stands against the rules. */
  readonly progress: XiProgress;
};

/**
 * The XI rules as a strip of chips: each role minimum, the flex places, the
 * overseas cap and the uncapped minimum. Every chip says its state in words
 * ("done", "needs more", "over the cap") and a mark, so colour is never the
 * only signal.
 *
 * @param props.progress - How the XI stands.
 * @returns The rules list.
 */
export function XiRules({ progress }: XiRulesProps) {
  return (
    <ul aria-label="Starting XI rules" {...stylex.props(styles.rules)}>
      {progress.roles.map((entry) => (
        <li
          key={entry.role}
          {...stylex.props(
            styles.rule,
            entry.met ? styles.ruleOk : styles.ruleNeed,
          )}
        >
          <span aria-hidden="true" {...stylex.props(styles.ruleMark)}>
            {entry.met ? "✓" : "○"}
          </span>
          {PLAYER_ROLE_LABELS_PLURAL[entry.role]}{" "}
          {Math.min(entry.have, entry.need)}/{entry.need}
          <span {...stylex.props(styles.hiddenText)}>
            {entry.met ? ", done" : ", needs more"}
          </span>
        </li>
      ))}
      <li {...stylex.props(styles.rule, styles.ruleNeed)}>
        <span aria-hidden="true" {...stylex.props(styles.ruleMark)}>
          ◇
        </span>
        Flex {progress.flexUsed}/{XI_FLEX_SLOTS}
      </li>
      <li
        {...stylex.props(
          styles.rule,
          progress.overseasOk ? styles.ruleNeed : styles.ruleWarn,
        )}
      >
        <span aria-hidden="true" {...stylex.props(styles.ruleMark)}>
          {progress.overseasOk ? "◇" : "!"}
        </span>
        Overseas {progress.overseas}/{XI_MAX_OVERSEAS} max
        <span {...stylex.props(styles.hiddenText)}>
          {progress.overseasOk ? "" : ", over the cap"}
        </span>
      </li>
      <li
        {...stylex.props(
          styles.rule,
          progress.uncappedMet ? styles.ruleOk : styles.ruleNeed,
        )}
      >
        <span aria-hidden="true" {...stylex.props(styles.ruleMark)}>
          {progress.uncappedMet ? "✓" : "○"}
        </span>
        Uncapped {Math.min(progress.uncapped, XI_MIN_UNCAPPED)}/
        {XI_MIN_UNCAPPED}
        <span {...stylex.props(styles.hiddenText)}>
          {progress.uncappedMet ? ", done" : ", needs more"}
        </span>
      </li>
    </ul>
  );
}
