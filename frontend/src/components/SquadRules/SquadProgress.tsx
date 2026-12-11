import * as stylex from "@stylexjs/stylex";

import type { RuleSubject } from "../../shared/utils/squad-composition";
import { RoleRack } from "./RoleRack";
import { styles } from "./SquadRules.styles";
import { SquadZones } from "./SquadZones";

/** The props for {@link SquadProgress}. */
type SquadProgressProps = {
  /** The squad to measure against the rules. */
  readonly squad: readonly RuleSubject[];
};

/**
 * A squad measured against the squad rules: the role rack with its flex
 * slots, then the three origin zones. It is shown in the rules panel and in
 * each owner's squad drawer, so an owner can see what a rival still needs.
 *
 * @param props.squad - The squad to measure against the rules.
 * @returns The role rack and the zones, each under a heading.
 */
export function SquadProgress({ squad }: SquadProgressProps) {
  return (
    <>
      <h3 {...stylex.props(styles.heading)}>Roles and flex slots</h3>
      <RoleRack squad={squad} />
      <h3 {...stylex.props(styles.heading)}>Where players come from</h3>
      <p {...stylex.props(styles.hint)}>
        Nine places are for Indian players. The other six are open, and overseas
        players can only use those.
      </p>
      <SquadZones squad={squad} />
    </>
  );
}
