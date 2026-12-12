"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { toAvatarStyle, universeForTheme, type AvatarStyle, type Universe } from "@/lib/illustrations";
import { DEFAULT_THEME, isTheme, type Theme } from "@/lib/themes";

/**
 * The theme and the motion setting live on <html> (data-theme, data-reduced-motion): Paramètres
 * changes them in place, with no reload. Illustrations subscribe to those attributes, so every
 * avatar and scene swaps at once. The provider only gives the server-rendered first value, so
 * the first paint already loads the right universe.
 */
const ServerAppearance = createContext<{ theme: Theme; reducedMotion: string; avatarStyle: AvatarStyle }>({
  theme: DEFAULT_THEME,
  reducedMotion: "auto",
  avatarStyle: "illustrated",
});

export function AppearanceProvider({
  theme, reducedMotion, avatarStyle = "illustrated", children,
}: { theme: Theme; reducedMotion: string; avatarStyle?: AvatarStyle; children: ReactNode }) {
  return <ServerAppearance.Provider value={{ theme, reducedMotion, avatarStyle }}>{children}</ServerAppearance.Provider>;
}

function subscribe(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-reduced-motion", "data-avatar-style"] });
  return () => observer.disconnect();
}

export function useTheme(): Theme {
  const server = useContext(ServerAppearance);
  const value = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme ?? server.theme,
    () => server.theme,
  );
  return isTheme(value) ? value : DEFAULT_THEME;
}

export function useUniverse(): Universe {
  return universeForTheme(useTheme());
}

/** The avatar style (`data-avatar-style` on <html>, ADR 0004 D10): Paramètres flips it in place. */
export function useAvatarStyle(): AvatarStyle {
  const server = useContext(ServerAppearance);
  const value = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.avatarStyle ?? server.avatarStyle,
    () => server.avatarStyle,
  );
  return toAvatarStyle(value);
}

/** True when the `reducedMotion` setting forces it, or `auto` and the OS asks for it. */
export function useReducedMotion(): boolean {
  const server = useContext(ServerAppearance);
  return useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      const stop = subscribe(callback);
      return () => {
        query.removeEventListener("change", callback);
        stop();
      };
    },
    () => {
      const mode = document.documentElement.dataset.reducedMotion ?? server.reducedMotion;
      return mode === "on" || (mode !== "off" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    },
    () => server.reducedMotion === "on",
  );
}
