"use client";

import { useState, useMemo } from "react";
import type { FeedResponse, ProcessedFeedItem } from "@/types";
import { Badge }    from "@/components/ui/Badge";
import { Chip, TickerChip } from "@/components/ui/Chip";

interface DeepDiveViewProps {
  feedData:  FeedResponse | undefined;
  onGoRadar: () => void;
}

export function DeepDiveView({ feedData, onGoRadar }: DeepDiveViewProps) {
  const items = feedData?.items ?? [];
  const [selected, setSelected] = useState<ProcessedFeedItem | null>(null);

  // Top candidates for deep dive — highest scoring Tier 1
  const candidates = useMemo(
    () => items.filter((i) => i.signalScore > 10).slice(0, 12),
    [items]
  );

  const active = selected ?? candidates[0] ?? null;

  if (items.length === 0) {
    return (
      <div className="anim-fade-in" style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", height: 320, gap: 14, textAlign: "center",
      }}>
        <div style={{ fontSize: 28, opacity: .2 }}>⌖</div>
        <p style={{ fontWeight: 700, fontSize: 16, color: "var(--color-text)", marginBottom: 4 }}>No signals loaded</p>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-text-dim)" }}>
          Refresh the feed to populate Deep Dive analysis
        </p>
        <button onClick={onGoRadar} style={{
          marginTop: 6, padding: "8px 20px", borderRadius: 8,
          background: "var(--color-accent-dim)",
          border: "1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)",
          color: "var(--color-accent)",
          fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, cursor: "pointer",
        }}>
          OPEN RADAR →
        </button>
      </div>
    );
  }

  return (
    <div className="anim-fade-up" style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}>
      {/* ── Sidebar: article list ──────────────────────── */}
      <div style={{
        background: "var(--color-surface)", border: "1px solid var(--color-border)",
        borderRadius: 12, padding: 14, boxShadow: "var(--color-shadow-sm)",
        maxHeight: "calc(100vh - 160px)", overflowY: "auto",
      }}>
        <div style={{
          fontFamily: "var(--font-sans)", fontSize: 10, fontWeight: 800,
          letterSpacing: ".09em", textTransform: "uppercase",
          color: "var(--color-text-dim)", marginBottom: 12,
        }}>
          Top Signals ({candidates.length})
        </div>
        {candidates.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelected(item)}
            style={{
              display: "block", width: "100%", textAlign: "left",
              padding: "10px 11px", marginBottom: 5, borderRadius: 8,
              border: `1px solid ${active?.id === item.id ? "var(--color-border-focus)" : "var(--color-border)"}`,
              background: active?.id === item.id ? "var(--color-accent-dim)" : "var(--color-surface-2)",
              cursor: "pointer", transition: "all .13s",
            }}
            onMouseEnter={(e) => {
              if (active?.id !== item.id)
                (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border-focus)";
            }}
            onMouseLeave={(e) => {
              if (active?.id !== item.id)
                (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)";
            }}
          >
            {/* Tier indicator */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span className={`tier-${item.signalTier}`} style={{
                fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700,
                letterSpacing: ".07em", padding: "1px 5px", borderRadius: 3,
              }}>T{item.signalTier}</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 800,
                color: item.signalScore >= 50 ? "var(--color-accent)"
                     : item.signalScore >= 25 ? "var(--color-blue)"
                     : "var(--color-text-dim)", lineHeight: 1 }}>
                {item.signalScore}
              </span>
            </div>
            <p style={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1.45, color: "var(--color-text)", marginBottom: 5 }}>
              {item.title.slice(0, 65)}{item.title.length > 65 ? "…" : ""}
            </p>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: item.sourceColor, fontWeight: 700 }}>
              {item.source}
            </span>
          </button>
        ))}
      </div>

      {/* ── Main: detail panel ────────────────────────── */}
      {active ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Header card */}
          <div style={{
            background: "var(--color-surface)", border: "1px solid var(--color-border)",
            borderRadius: 12, padding: 24, boxShadow: "var(--color-shadow-sm)",
          }}>
            {/* Source + time row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: active.sourceColor }}>
                  {active.source}
                </span>
                <span className={`tier-${active.signalTier}`} style={{
                  fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                  letterSpacing: ".07em", padding: "2px 7px", borderRadius: 4,
                }}>TIER {active.signalTier}</span>
              </div>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-dim)" }}>
                {active.publishedAt ? new Date(active.publishedAt).toLocaleString() : "—"}
              </span>
            </div>

            {/* Title */}
            <h2 style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.42, color: "var(--color-text)", marginBottom: 16 }}>
              {active.title}
            </h2>

            {/* KPI row */}
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16,
              padding: "14px 0", borderTop: "1px solid var(--color-border)",
              borderBottom: "1px solid var(--color-border)", marginBottom: 18,
            }}>
              {[
                { label: "Signal Score",  value: `${active.signalScore}/100`, col: "var(--color-accent)" },
                { label: "Tier",         value: `Tier ${active.signalTier}`,  col: "var(--color-accent)" },
                { label: "Sentiment",    value: active.sentiment.charAt(0).toUpperCase() + active.sentiment.slice(1),
                  col: active.sentiment === "bullish" ? "var(--color-green)"
                     : active.sentiment === "bearish" ? "var(--color-red)"
                     : "var(--color-text-dim)" },
                { label: "Source",       value: active.source, col: active.sourceColor },
              ].map((s) => (
                <div key={s.label}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600,
                    letterSpacing: ".09em", textTransform: "uppercase",
                    color: "var(--color-text-dim)", marginBottom: 5 }}>
                    {s.label}
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: s.col }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Score bar */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)" }}>SIGNAL STRENGTH</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, color: "var(--color-accent)" }}>
                  {active.signalScore}/100
                </span>
              </div>
              <div className="score-track" style={{ height: 7 }}>
                <div className="score-fill" style={{
                  width: `${active.signalScore}%`,
                  background: active.signalScore >= 60 ? "var(--color-accent)"
                            : active.signalScore >= 30 ? "var(--color-blue)"
                            : "var(--color-text-dim)",
                }} />
              </div>
            </div>

            {/* Summary */}
            <p style={{ fontSize: 14.5, lineHeight: 1.82, color: "var(--color-text-muted)",
              paddingLeft: 16, borderLeft: "3px solid var(--color-accent)", marginBottom: 18 }}>
              {active.summary || "Full article text not available in the RSS feed. Click the link below to read the complete article."}
            </p>

            {/* Tags + link */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <Badge score={active.sentScore} />
              {active.tickers.map((t) => <TickerChip key={t} sym={t} />)}
              {active.themes.map((th) => <Chip key={th}>{th}</Chip>)}
              {active.signalTags.map((tag) => (
                <span key={tag} className={`tier-${active.signalTier}`} style={{
                  fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                  letterSpacing: ".06em", padding: "2px 7px", borderRadius: 4,
                }}>{tag}</span>
              ))}
              <a href={active.url} target="_blank" rel="noopener noreferrer"
                style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 11,
                  fontWeight: 700, color: "var(--color-accent)", textDecoration: "none" }}>
                Read full article →
              </a>
            </div>
          </div>

          {/* Narrative map */}
          <div style={{
            background: "var(--color-surface)", border: "1px solid var(--color-border)",
            borderRadius: 12, padding: 24, boxShadow: "var(--color-shadow-sm)",
          }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 11, fontWeight: 800,
              letterSpacing: ".09em", textTransform: "uppercase",
              color: "var(--color-text-dim)", marginBottom: 16 }}>
              Why This Signal Matters
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { label: "Signal Type",      body: active.signalTags.length > 0 ? `This article triggered the following signal keywords: ${active.signalTags.join(", ")}. These patterns historically precede significant price movements.` : "General investment intelligence — monitor for follow-up catalysts." },
                { label: "Sector Context",   body: active.themes.length > 0 ? `Themes detected: ${active.themes.join(", ")}. Cross-reference with other signals in these sectors for confirmation.` : "No specific sector theme detected in this article." },
                { label: "Action Framework", body: active.signalTier === 1 ? "Tier 1 signal — warrants immediate research. Cross-check with SEC EDGAR, price action, and options flow. Do not act on this signal alone." : active.signalTier === 2 ? "Tier 2 signal — add to watchlist and monitor for confirmation signals over 24–72 hours." : "Tier 3 context signal — useful for broader narrative tracking, lower urgency." },
                { label: "Risk Note",        body: "This is automated signal detection, not financial advice. Always verify with primary sources, conduct your own due diligence, and consult a licensed financial advisor before making investment decisions." },
              ].map((s) => (
                <div key={s.label} style={{
                  background: "var(--color-surface-2)", border: "1px solid var(--color-border)",
                  borderRadius: 8, padding: 16,
                }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                    letterSpacing: ".09em", textTransform: "uppercase",
                    color: "var(--color-accent)", marginBottom: 8 }}>{s.label}</div>
                  <p style={{ fontSize: 13, lineHeight: 1.75, color: "var(--color-text-muted)", fontWeight: 400 }}>
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
