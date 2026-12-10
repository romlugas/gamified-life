"use client";

import { useEffect, useState } from "react";
import { detectEnv } from "./env";
import { chooseScene, resolveReducedMotion, type ReducedMotionSetting, type SceneMode } from "./scene-mode";

export interface SceneChoice {
  kind: "2d" | "3d";
  reduced: boolean;
  mobile: boolean;
}

/**
 * 2D or 3D for a scene (ADR 0001 D7). The server and the first client render say "2d", so there is
 * no hydration mismatch; the real answer comes after mount and follows the media query and the window size.
 */
export function useSceneChoice(sceneMode: SceneMode, reducedMotionSetting: ReducedMotionSetting): SceneChoice {
  const [choice, setChoice] = useState<SceneChoice>({ kind: "2d", reduced: false, mobile: false });
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const env = detectEnv(media.matches);
      const reduced = resolveReducedMotion(reducedMotionSetting, env.mediaReducedMotion);
      const next: SceneChoice = { kind: chooseScene(sceneMode, reduced, env), reduced, mobile: env.mobile };
      setChoice((prev) => (prev.kind === next.kind && prev.reduced === next.reduced && prev.mobile === next.mobile ? prev : next));
    };
    update();
    media.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [sceneMode, reducedMotionSetting]);
  return choice;
}
