"use client";

import { useEffect, useRef, useState } from "react";
import { tweenPalette, watchPalette, type Palette } from "./palette";

/** Palette of the active theme. A theme switch crossfades over 400 ms, instantly with reduced motion. */
export function usePalette(reducedMotion: boolean): Palette | null {
  const [palette, setPalette] = useState<Palette | null>(null);
  const current = useRef<Palette | null>(null);
  useEffect(() => {
    let cancel = () => {};
    const unwatch = watchPalette((next) => {
      cancel();
      cancel = tweenPalette(() => current.current ?? next, next, current.current && !reducedMotion ? 400 : 0, (p) => {
        current.current = p;
        setPalette(p);
      });
    });
    return () => { cancel(); unwatch(); };
  }, [reducedMotion]);
  return palette;
}
