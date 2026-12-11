"use client";

import {
  ErrorScreen,
  ScoreboardArt,
} from "../components/ErrorScreen/ErrorScreen";
import { ErrorShell } from "./_components/ErrorShell";

/**
 * The app-wide error boundary. It catches an error thrown while a route renders.
 * It offers **Try again**, which re-renders the route, and the way home. The
 * error itself is never shown, since its message can carry internals.
 *
 * @param props.reset - Re-renders the route that failed.
 * @returns The error page.
 */
export default function AppError({
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <ErrorShell>
      <ErrorScreen
        art={<ScoreboardArt digits="500" />}
        label="Error"
        title="Something went wrong"
        message="That didn’t work on our side. Try again, or head back home."
        failure
        onRetry={reset}
      />
    </ErrorShell>
  );
}
