"use client";

import { useEffect, useRef } from "react";
import { eventBus } from "@/client/event-bus";
import { planEffects, type SceneEffect } from "./effects";

/** Subscribes to the client event bus and hands the planned effects to `onEffects`. */
export function useSceneEffects(onEffects: (effects: SceneEffect[]) => void): void {
  const ref = useRef(onEffects);
  useEffect(() => { ref.current = onEffects; });
  useEffect(
    () =>
      eventBus.subscribe((events) => {
        const effects = planEffects(events);
        if (effects.length > 0) ref.current(effects);
      }),
    [],
  );
}
