import type { DomainEvent } from "@gamified-life/engine";

/**
 * Client-side bus for engine events. `runAction` publishes every batch of events here; the 3D scene
 * (M3), sounds and counters subscribe. Listeners must not throw; one that does is isolated.
 */
export type EventListener = (events: readonly DomainEvent[]) => void;

const listeners = new Set<EventListener>();

export const eventBus = {
  subscribe(listener: EventListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  publish(events: readonly DomainEvent[]): void {
    if (events.length === 0) return;
    for (const listener of [...listeners]) {
      try {
        listener(events);
      } catch {
        // A broken subscriber must not stop the others or the toasts.
      }
    }
  },
};
