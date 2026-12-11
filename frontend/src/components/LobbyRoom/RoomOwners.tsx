import * as stylex from "@stylexjs/stylex";

import type { Owner } from "../../shared/types/lobby.types";
import { franchiseAbbreviation } from "../../shared/utils/franchise-label";
import { lobbyAdmin } from "../../shared/utils/lobby-room";
import { CrownIcon, LockIcon } from "./RoomIcons";
import { styles } from "./RoomOwners.styles";

/** The props for {@link RoomOwners}. */
type RoomOwnersProps = {
  /** The lobby's owners, in join order. */
  readonly owners: readonly Owner[];
  /** The viewer's guest ID, so their own row is marked. */
  readonly guestId: string;
};

/**
 * The owners in the lobby. The admin and the viewer are marked with words and a
 * shape, not colour alone: an "Admin" badge with a crown, and a "You" badge.
 *
 * @param props.owners - The lobby's owners.
 * @param props.guestId - The viewer's guest ID.
 * @returns The owners section.
 */
export function RoomOwners({ owners, guestId }: RoomOwnersProps) {
  const admin = lobbyAdmin(owners);
  return (
    <section aria-labelledby="room-owners-heading">
      <h2 id="room-owners-heading" {...stylex.props(styles.heading)}>
        Owners
      </h2>
      <ul {...stylex.props(styles.list)}>
        {owners.map((owner, index) => {
          const isAdmin = owner.guestId === admin?.guestId;
          const isYou = owner.guestId === guestId;
          return (
            <li
              key={owner.guestId}
              {...stylex.props(
                styles.row,
                styles.delay(index),
                isYou && styles.you,
              )}
            >
              <span
                aria-hidden="true"
                {...stylex.props(styles.avatar, isAdmin && styles.admin)}
              >
                {owner.displayName.charAt(0).toUpperCase()}
              </span>
              <span {...stylex.props(styles.main)}>
                <span {...stylex.props(styles.top)}>
                  <strong {...stylex.props(styles.name)}>
                    {owner.displayName}
                  </strong>
                  {isAdmin ? (
                    <span {...stylex.props(styles.badge, styles.adminBadge)}>
                      <CrownIcon size={14} />
                      Admin
                    </span>
                  ) : null}
                  {isYou ? (
                    <span {...stylex.props(styles.badge, styles.youBadge)}>
                      You
                    </span>
                  ) : null}
                </span>
                <span
                  {...stylex.props(
                    styles.franchise,
                    owner.franchiseId !== null && styles.locked,
                  )}
                >
                  {owner.franchiseId !== null ? (
                    <>
                      <LockIcon size={14} />
                      Locked {franchiseAbbreviation(owner.franchiseId)}
                    </>
                  ) : (
                    "No franchise yet"
                  )}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
