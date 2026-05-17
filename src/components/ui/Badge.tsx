import type { CSSProperties } from "react";

interface BadgeProps { score: number; style?: CSSProperties; }

export function Badge({ score, style }: BadgeProps) {
  const bull = score > 0.3, bear = score < -0.1;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
      letterSpacing: ".08em", padding: "2px 7px", borderRadius: 4, flexShrink: 0,
      color:      bull ? "var(--color-green)"    : bear ? "var(--color-red)"    : "var(--color-text-dim)",
      background: bull ? "var(--color-green-dim)": bear ? "var(--color-red-dim)": "transparent",
      border: `1px solid ${bull ? "color-mix(in srgb, var(--color-green) 25%, transparent)"
                           : bear ? "color-mix(in srgb, var(--color-red) 25%, transparent)"
                           : "var(--color-border)"}`,
      ...style,
    }}>
      {bull ? "BULLISH" : bear ? "BEARISH" : "NEUTRAL"}
    </span>
  );
}
