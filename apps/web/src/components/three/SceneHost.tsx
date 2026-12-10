"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { DashboardDto } from "@/server/services/player";
import { Scene2D } from "../dashboard/Scene2D";
import { chooseScene, resolveReducedMotion, type ReducedMotionSetting, type SceneMode } from "./scene-mode";
import { detectEnv } from "./env";

/** three, r3f and the scene code live in this chunk only; it is fetched when the 3D scene is chosen. */
const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false, loading: () => <div className="scene3d" aria-hidden="true" /> });

interface Props {
  dashboard: DashboardDto;
  sceneMode: SceneMode;
  reducedMotionSetting: ReducedMotionSetting;
}

/**
 * Picks the 2D dashboard scene or the 3D one (ADR 0001 D7). The server and the first client render
 * both show the 2D version, so there is no hydration mismatch and no flash of an error state.
 */
export function SceneHost({ dashboard, sceneMode, reducedMotionSetting }: Props) {
  const [choice, setChoice] = useState<{ kind: "2d" | "3d"; reduced: boolean; mobile: boolean }>({ kind: "2d", reduced: false, mobile: false });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const env = detectEnv(media.matches);
      const reduced = resolveReducedMotion(reducedMotionSetting, env.mediaReducedMotion);
      setChoice({ kind: chooseScene(sceneMode, reduced, env), reduced, mobile: env.mobile });
    };
    update();
    media.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [sceneMode, reducedMotionSetting]);

  if (choice.kind === "2d") return <Scene2D dashboard={dashboard} />;
  return (
    <>
      <Scene3D dashboard={dashboard} reducedMotion={choice.reduced} mobile={choice.mobile} />
      {/* Same data for screen readers; the canvas is aria-hidden. */}
      <div className="sr-only"><Scene2D dashboard={dashboard} /></div>
    </>
  );
}
