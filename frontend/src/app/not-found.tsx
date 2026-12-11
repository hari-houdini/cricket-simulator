import {
  ErrorScreen,
  ScoreboardArt,
} from "../components/ErrorScreen/ErrorScreen";
import { ErrorShell } from "./_components/ErrorShell";

/**
 * The app-wide 404. Next.js renders it for any URL no route matches, and for
 * `notFound()` calls. Retrying cannot help here, so it offers only the way home.
 *
 * @returns The not-found page.
 */
export default function NotFound() {
  return (
    <ErrorShell>
      <ErrorScreen
        art={<ScoreboardArt digits="404" />}
        label="Not found"
        title="Page not found"
        message="We couldn’t find that page. It may have moved, or the link may be wrong."
      />
    </ErrorShell>
  );
}
