import type { SceneEnv } from "./scene-mode";

let webglCache: boolean | undefined;

/** webgl2 first, then webgl. Cached: creating contexts is not free and browsers cap them. */
export function hasWebGL(): boolean {
  if (webglCache !== undefined) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webglCache = gl !== null;
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

export function detectEnv(mediaReducedMotion: boolean): SceneEnv {
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  return { webgl: hasWebGL(), mediaReducedMotion, mobile };
}
