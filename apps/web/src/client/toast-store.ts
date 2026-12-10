import type { ToastSpec } from "./toast-mapping";

/** Small external store (no provider needed): runAction can push toasts from anywhere. */
export interface ToastItem extends ToastSpec {
  id: number;
}

/** At most this many toasts are shown; older ones collapse into "+N". */
export const MAX_VISIBLE = 3;

const EMPTY: readonly ToastItem[] = Object.freeze([]);
let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export const toastStore = {
  getSnapshot: (): readonly ToastItem[] => items,
  getServerSnapshot: (): readonly ToastItem[] => EMPTY,
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  push(spec: ToastSpec): number {
    const id = nextId++;
    items = [...items, { ...spec, id }];
    emit();
    return id;
  },
  pushAll(specs: readonly ToastSpec[]): void {
    for (const spec of specs) this.push(spec);
  },
  dismiss(id: number): void {
    const next = items.filter((item) => item.id !== id);
    if (next.length === items.length) return;
    items = next;
    emit();
  },
  clear(): void {
    items = [];
    emit();
  },
};

/** Splits the stack into the toasts shown (newest last) and the count of collapsed older ones. */
export function visibleToasts(all: readonly ToastItem[]): { shown: ToastItem[]; hidden: number } {
  const hidden = Math.max(0, all.length - MAX_VISIBLE);
  return { shown: all.slice(hidden), hidden };
}
