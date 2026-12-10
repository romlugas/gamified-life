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
