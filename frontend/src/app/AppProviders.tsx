"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useState } from "react";

import { GuestSessionProvider } from "../components/GuestSessionProvider/GuestSessionProvider";
import {
  createGameApi,
  resolveApiMode,
} from "../services/game-api/create-game-api";
import type { GameApi } from "../shared/types/game-api.types";

/**
 * The debug panel, loaded only in development. Next inlines `NODE_ENV`, so a
 * production build drops this branch and never ships the panel or the scenario code.
 */
const DebugPanel =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () =>
          import("./_components/DebugPanel/DebugPanel").then(
            (module) => module.DebugPanel,
          ),
        { ssr: false },
      )
    : null;

/**
 * Creates the game API once for this page load and shares it with the app. The
 * mock keeps its lobbies in memory, so the API must outlive client navigation.
 * The toast region is not here: each route group's shell mounts it inside its
 * own fonts, so a notice takes the page's type. In development on mock data, the
 * debug panel sits here too, so it is on every page.
 *
 * @param props.children - The app shell and pages.
 * @returns The children inside a guest session.
 */
export function AppProviders({ children }: { readonly children: ReactNode }) {
  const [api] = useState<GameApi>(() => createGameApi());
  const showDebug =
    DebugPanel !== null &&
    resolveApiMode(process.env.NEXT_PUBLIC_API_MODE) === "mock";
  return (
    <GuestSessionProvider api={api}>
      {children}
      {showDebug && DebugPanel ? <DebugPanel /> : null}
    </GuestSessionProvider>
  );
}
