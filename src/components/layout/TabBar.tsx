"use client";

import type { TabId, TabConfig } from "@/types";

interface TabBarProps { tabs: TabConfig[]; activeTab: TabId; onTabChange: (id: TabId) => void; }

const TAB_DESCRIPTIONS: Record<TabId, string> = {
  overview: "T1 signals & market pulse",
  radar:    "Ticker velocity & deviation",
  feed:     "Scored & ranked intelligence",
  deep:     "Full article analysis",
};

export function TabBar({ tabs, activeTab, onTabChange }: TabBarProps) {
  return (
    <nav role="tablist" style={{
      position: "sticky", top: 54, zIndex: 100,
      display: "flex", alignItems: "stretch", padding: "0 24px",
      background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)", gap: 2,
    }}>
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button key={tab.id} role="tab" aria-selected={active}
            onClick={() => onTabChange(tab.id)}
            style={{
              display: "flex", flexDirection: "column", alignItems: "flex-start",
              justifyContent: "center", gap: 1, padding: "10px 18px",
              border: "none",
              borderBottom: active ? "2px solid var(--color-accent)" : "2px solid transparent",
              background: "transparent",
              fontFamily: "var(--font-sans)", cursor: "pointer",
              transition: "opacity .15s, border-color .15s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLElement).style.opacity = "0.75"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 13.5, fontWeight: active ? 800 : 500,
                color: active ? "var(--color-accent)" : "var(--color-text-muted)", letterSpacing: ".01em" }}>
                {tab.label}
              </span>
              {tab.badge !== undefined && (
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                  padding: "1px 6px", borderRadius: 10,
                  background: active ? "var(--color-accent-dim)" : "var(--color-surface-2)",
                  color: active ? "var(--color-accent)" : "var(--color-text-dim)",
                  border: active ? "1px solid color-mix(in srgb, var(--color-accent) 28%, transparent)" : "1px solid var(--color-border)" }}>
                  {tab.badge}
                </span>
              )}
            </div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9,
              color: active ? "var(--color-accent)" : "var(--color-text-dim)",
              opacity: active ? 0.75 : 0.6, letterSpacing: ".04em" }}>
              {TAB_DESCRIPTIONS[tab.id]}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
