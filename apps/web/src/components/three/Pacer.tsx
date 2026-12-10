"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/** Drives `frameloop="demand"`: invalidates at the fps cap while animating, never when hidden. */
export function Pacer({ fps, animate }: { fps: number; animate: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    if (!animate) return;
    let timer: number | undefined;
    const start = () => {
      stop();
      timer = window.setInterval(invalidate, 1000 / fps);
    };
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [animate, fps, invalidate]);
  return null;
}
