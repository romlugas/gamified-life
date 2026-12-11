import { useSyncExternalStore } from "react";

/** A per-device choice kept in localStorage (the Tableau/Liste switch of Tasks: not a `Setting`). */
export type TasksView = "board" | "list";
const KEY = "tasks.view";
const listeners = new Set<() => void>();

function read(): TasksView | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "board" || value === "list" ? value : null;
  } catch {
    return null;
  }
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function setTasksView(view: TasksView): void {
  try {
    window.localStorage.setItem(KEY, view);
  } catch {
    // Storage blocked: the choice only lasts until the page reloads.
  }
  listeners.forEach((callback) => callback());
}

/** Stored choice, else the board on a wide screen and the list on a phone. Null on the server. */
export function useTasksView(): TasksView | null {
  return useSyncExternalStore(
    subscribe,
    () => read() ?? (window.matchMedia("(min-width: 1024px)").matches ? "board" : "list"),
    () => null,
  );
}

/** Same idea for the Domaines de vie page: the map or the 1.0 list. */
export type AreasViewMode = "map" | "list";
const AREAS_KEY = "areas.view";

function readAreas(): AreasViewMode | null {
  try {
    const value = window.localStorage.getItem(AREAS_KEY);
    return value === "map" || value === "list" ? value : null;
  } catch {
    return null;
  }
}

export function setAreasView(view: AreasViewMode): void {
  try {
    window.localStorage.setItem(AREAS_KEY, view);
  } catch {
    // Storage blocked: the choice only lasts until the page reloads.
  }
  listeners.forEach((callback) => callback());
}

/** Stored choice, else the map on a desktop and the list on a phone. Null on the server. */
export function useAreasView(): AreasViewMode | null {
  return useSyncExternalStore(
    subscribe,
    () => readAreas() ?? (window.matchMedia("(min-width: 1024px)").matches ? "map" : "list"),
    () => null,
  );
}

/** True below 640 px (the map pins become numbered dots there). False on the server. */
export function useNarrow(): boolean {
  return useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(max-width: 639px)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(max-width: 639px)").matches,
    () => false,
  );
}
