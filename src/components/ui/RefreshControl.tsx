"use client";

import { useState } from "react";
import { REFRESH_OPTIONS } from "@/hooks/useFeed";
import type { RefreshIntervalMs } from "@/types";

interface RefreshControlProps {
  isValidating:    boolean;
  isRefreshing:    boolean;
  lastRefreshed:   Date | null;
  refreshInterval: RefreshIntervalMs;
  cacheAge?:       number;
  tier1Count?:     number;
  onRefresh:       () => void;
  onIntervalChange:(ms: RefreshIntervalMs) => void;
}

export function RefreshControl({
  isValidating, isRefreshing, lastRefreshed, refreshInterval,
  cacheAge, tier1Count, onRefresh, onIntervalChange,
}: RefreshControlProps) {
  const [showMenu, setShowMenu] = useState(false);
  const busy = isRefreshing || isValidating;
  const curLabel = REFRESH_OPTIONS.find((o) => o.value === refreshInterval)?.label ?? "—";
  const timeStr  = lastRefreshed
    ? lastRefreshed.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit", second:"2-digit" })
    : null;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:0, width:"100%" }}>
      {/* ── Loading progress bar (full-width, only when busy) ── */}
      <div style={{
        height: 3, borderRadius: 3, overflow: "hidden", marginBottom: 10,
        background: "var(--color-border)",
        opacity: busy ? 1 : 0,
        transition: "opacity .3s",
      }}>
        <div style={{
          height: "100%",
          background: "linear-gradient(90deg, var(--color-accent), var(--color-blue), var(--color-accent))",
          backgroundSize: "200% 100%",
          animation: busy ? "rcSlide 1.2s linear infinite" : "none",
          borderRadius: 3,
          width: "60%",
        }} />
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
        {/* T1 alert */}
        {(tier1Count ?? 0) > 0 && (
          <span style={{
            fontFamily:"var(--font-mono)", fontSize:10, fontWeight:700,
            padding:"3px 8px", borderRadius:5,
            background:"var(--color-accent-dim)",
            color:"var(--color-accent)",
            border:"1px solid color-mix(in srgb, var(--color-accent) 28%, transparent)",
            letterSpacing:".06em",
          }}>
            ⚡ {tier1Count} T1 {tier1Count === 1 ? "signal" : "signals"}
          </span>
        )}

        {/* Status text */}
        <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--color-text-dim)" }}>
          {busy
            ? "Fetching live signals…"
            : cacheAge && cacheAge > 0
              ? `cache ${cacheAge < 60 ? `${cacheAge}s` : `${Math.round(cacheAge/60)}m`} old`
              : timeStr
                ? `updated ${timeStr}`
                : "not yet loaded"}
        </span>

        {/* Interval selector */}
        <div style={{ position:"relative", marginLeft:"auto" }}>
          <button
            onClick={() => setShowMenu((v) => !v)}
            style={{
              display:"flex", alignItems:"center", gap:5, padding:"5px 10px",
              background:"var(--color-surface-2)", border:"1px solid var(--color-border)",
              borderRadius:7, cursor:"pointer",
              fontFamily:"var(--font-mono)", fontSize:10, fontWeight:600,
              color:"var(--color-text-muted)", transition:"border-color .15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--color-accent)")}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--color-border)")}
          >
            <ClockIcon />
            {curLabel}
            <ChevronIcon />
          </button>
          {showMenu && (
            <div style={{
              position:"absolute", top:"calc(100% + 5px)", right:0, zIndex:500,
              background:"var(--color-surface)",
              border:"1px solid var(--color-border)", borderRadius:9, padding:5,
              minWidth:120, boxShadow:"var(--color-shadow-md)",
              animation:"fadeUp .18s ease both",
            }}>
              {REFRESH_OPTIONS.map((opt) => (
                <button key={opt.value}
                  onClick={() => { onIntervalChange(opt.value); setShowMenu(false); }}
                  style={{
                    display:"block", width:"100%", padding:"7px 12px",
                    border:"none", borderRadius:6, cursor:"pointer", textAlign:"left",
                    fontFamily:"var(--font-mono)", fontSize:11, fontWeight:600,
                    color: opt.value === refreshInterval ? "var(--color-accent)" : "var(--color-text-muted)",
                    background: opt.value === refreshInterval ? "var(--color-accent-dim)" : "transparent",
                    transition:"background .1s",
                  }}
                  onMouseEnter={(e) => { if (opt.value !== refreshInterval) (e.currentTarget.style.background = "var(--color-surface-2)"); }}
                  onMouseLeave={(e) => { if (opt.value !== refreshInterval) (e.currentTarget.style.background = "transparent"); }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Refresh button */}
        <button
          onClick={() => { onRefresh(); setShowMenu(false); }}
          disabled={busy}
          aria-label="Refresh feed now"
          style={{
            display:"flex", alignItems:"center", gap:6, padding:"5px 14px",
            background: busy ? "var(--color-surface-2)" : "var(--color-accent-dim)",
            border:`1px solid color-mix(in srgb, var(--color-accent) ${busy ? 15 : 30}%, transparent)`,
            borderRadius:7, cursor: busy ? "not-allowed" : "pointer",
            fontFamily:"var(--font-mono)", fontSize:10, fontWeight:700,
            letterSpacing:".05em",
            color: busy ? "var(--color-text-dim)" : "var(--color-accent)",
            transition:"all .15s",
            opacity: busy ? 0.7 : 1,
          }}
        >
          {busy ? (
            <>
              <span style={{
                width:12, height:12, borderRadius:"50%",
                border:"2px solid var(--color-border)",
                borderTopColor:"var(--color-accent)",
                animation:"spin .7s linear infinite",
                display:"inline-block", flexShrink:0,
              }} />
              FETCHING…
            </>
          ) : (
            <>
              <RefreshIcon />
              REFRESH
            </>
          )}
        </button>
      </div>

      {/* Inline keyframes */}
      <style>{`
        @keyframes rcSlide {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 14 14" fill="none" style={{ color:"var(--color-text-dim)", flexShrink:0 }}>
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M7 4.5V7L8.8 8.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
function RefreshIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 14 14" fill="none" style={{ flexShrink:0 }}>
      <path d="M2 7a5 5 0 0 1 9-3M12 7a5 5 0 0 1-9 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M11 4l1-2 1 2M3 10l-1 2-1-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function ChevronIcon() {
  return (
    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" style={{ color:"var(--color-text-dim)" }}>
      <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
