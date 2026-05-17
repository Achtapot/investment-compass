import type { CSSProperties, ReactNode } from "react";

interface ChipProps { children: ReactNode; accent?: boolean; style?: CSSProperties; }

export function Chip({ children, accent = false, style }: ChipProps) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600,
      letterSpacing: ".06em", padding: "3px 8px", borderRadius: 5, flexShrink: 0,
      border: accent ? "1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)" : "1px solid var(--color-border)",
      color:  accent ? "var(--color-accent)"    : "var(--color-text-muted)",
      background: accent ? "var(--color-accent-dim)" : "var(--color-surface-2)",
      whiteSpace: "nowrap",
      ...style,
    }}>
      {children}
    </span>
  );
}

export function TickerChip({ sym }: { sym: string }) {
  return <Chip accent style={{ fontSize: 9 }}>${sym}</Chip>;
}
