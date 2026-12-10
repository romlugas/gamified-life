import type { CSSProperties } from "react";

/** Progress bar. `progress` is 0..1. The colour (a Life Area's Bar Color) goes through a CSS variable. */
export function Bar({ progress, color, label }: { progress: number; color?: string; label: string }) {
  const percent = Math.max(0, Math.min(100, Math.floor(progress * 100)));
  return (
    <span
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label}
      style={color ? ({ "--bar-color": color } as CSSProperties) : undefined}
    >
      <span className="progress__fill" style={{ width: `${percent}%` }} />
    </span>
  );
}
