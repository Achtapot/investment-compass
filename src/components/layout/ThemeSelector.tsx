"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { THEME_OPTIONS } from "@/lib/themes";
import type { ThemeId, ThemeOption } from "@/types";

const GROUPS = ["Warm", "Cool", "Natural", "Bold"] as const;

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen]     = useState(false);
  const ref                 = useRef<HTMLDivElement>(null);
  const current             = THEME_OPTIONS.find((t) => t.id === theme)!;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const grouped = GROUPS.map((g) => ({
    group:  g,
    themes: THEME_OPTIONS.filter((t) => t.group === g),
  }));

  return (
    <div ref={ref} style={{ position: "relative" }}>
      {/* Trigger */}
      <button
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Choose colour theme"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "6px 11px",
          background: "var(--color-surface-2)",
          border: "1px solid var(--color-border)",
          borderRadius: 9, cursor: "pointer",
          transition: "border-color .15s",
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-accent)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)"; }}
      >
        <Swatch colors={current.swatches} size={18} />
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 12.5, fontWeight: 600, color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>
          {current.name}
        </span>
        <ChevronIcon open={open} />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="listbox"
          style={{
            position: "absolute", top: "calc(100% + 7px)", right: 0,
            width: 248,
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 12, padding: "8px 6px",
            boxShadow: "var(--color-shadow-lg)",
            zIndex: 999,
            animation: "fadeUp .22s cubic-bezier(.22,1,.36,1) both",
            maxHeight: 480, overflowY: "auto",
          }}
        >
          {grouped.map(({ group, themes }) => (
            <div key={group}>
              {/* Group header */}
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                letterSpacing: ".09em", textTransform: "uppercase",
                color: "var(--color-text-dim)", padding: "6px 10px 5px",
              }}>
                {group}
              </div>

              {/* Theme options */}
              {themes.map((opt) => (
                <ThemeRow
                  key={opt.id}
                  opt={opt}
                  active={opt.id === theme}
                  onSelect={(id) => { setTheme(id); setOpen(false); }}
                />
              ))}

              {/* Separator */}
              {group !== "Bold" && (
                <div style={{ height: 1, background: "var(--color-border)", margin: "5px 10px" }} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Sub-components ──────────────────────────────────────────────── */

function ThemeRow({
  opt, active, onSelect,
}: {
  opt: ThemeOption;
  active: boolean;
  onSelect: (id: ThemeId) => void;
}) {
  return (
    <button
      role="option"
      aria-selected={active}
      onClick={() => onSelect(opt.id)}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        width: "100%", padding: "8px 10px",
        border: "none", borderRadius: 8,
        background: active ? "var(--color-accent-dim)" : "transparent",
        cursor: "pointer", textAlign: "left",
        transition: "background .12s",
      }}
      onMouseEnter={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.background = "var(--color-surface-2)";
      }}
      onMouseLeave={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
      }}
    >
      <Swatch colors={opt.swatches} size={26} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: active ? 700 : 600,
          color: active ? "var(--color-accent)" : "var(--color-text)", lineHeight: 1.3 }}>
          {opt.name}
        </div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10,
          color: "var(--color-text-dim)", marginTop: 1 }}>
          {opt.description}
        </div>
      </div>
      {active && <CheckIcon />}
    </button>
  );
}

function Swatch({ colors, size }: { colors: [string, string]; size: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 5, overflow: "hidden",
      flexShrink: 0, border: "1px solid rgba(0,0,0,.08)", display: "flex",
    }}>
      <div style={{ flex: 1, background: colors[0] }} />
      <div style={{ width: size / 2.5, background: colors[1] }} />
    </div>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg width={11} height={11} viewBox="0 0 12 12" fill="none"
      style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s",
        color: "var(--color-text-dim)", flexShrink: 0 }}>
      <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width={13} height={13} viewBox="0 0 14 14" fill="none"
      style={{ color: "var(--color-accent)", flexShrink: 0, marginLeft: "auto" }}>
      <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
