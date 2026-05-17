"use client";

import { useMemo } from "react";
import type { FeedResponse, ProcessedFeedItem } from "@/types";
import { Badge }        from "@/components/ui/Badge";
import { Chip, TickerChip } from "@/components/ui/Chip";
import { RefreshControl } from "@/components/ui/RefreshControl";
import { T1SignalChart }  from "@/components/charts/T1SignalChart";

const THEME_COLORS = ["#96620A","#1460AF","#246024","#841E44","#4A2EA0","#0A6840"];

interface OverviewViewProps {
  feedData:     FeedResponse | undefined;
  isLoading:    boolean;
  isValidating: boolean;
  isRefreshing: boolean;
  lastRefreshed: Date | null;
  refreshInterval: number;
  cacheAge?:    number;
  onRefresh:    () => void;
  onIntervalChange: (ms: number) => void;
  onSelectArticle?: (article: ProcessedFeedItem) => void;
}

interface TickerMeta { sym: string; count: number; avgScore: number; topSentiment: string; col: string; }
interface ThemeMeta  { name: string; count: number; col: string; }

const card = (extra?: React.CSSProperties): React.CSSProperties => ({
  background: "var(--color-surface)", border: "1px solid var(--color-border)",
  borderRadius: 12, padding: 22, boxShadow: "var(--color-shadow-sm)", ...extra,
});
const card2 = (extra?: React.CSSProperties): React.CSSProperties => ({
  background: "var(--color-surface-2)", border: "1px solid var(--color-border)",
  borderRadius: 8, padding: 14, ...extra,
});

export function OverviewView({
  feedData, isLoading, isValidating, lastRefreshed,
  refreshInterval, cacheAge, onRefresh, onIntervalChange, onSelectArticle,
}: OverviewViewProps) {
  const items = feedData?.items ?? [];

  // Derive top tickers from feed
  const topTickers = useMemo<TickerMeta[]>(() => {
    const map = new Map<string, { count: number; totalScore: number; sents: string[] }>();
    for (const item of items) {
      for (const sym of item.tickers) {
        const existing = map.get(sym) ?? { count: 0, totalScore: 0, sents: [] };
        map.set(sym, {
          count: existing.count + 1,
          totalScore: existing.totalScore + item.signalScore,
          sents: [...existing.sents, item.sentiment],
        });
      }
    }
    return Array.from(map.entries())
      .map(([sym, v], i) => {
        const sentCounts = { bullish: 0, bearish: 0, neutral: 0 };
        v.sents.forEach((s) => { sentCounts[s as keyof typeof sentCounts]++; });
        const topSentiment = Object.entries(sentCounts)
          .sort((a, b) => b[1] - a[1])[0][0];
        return {
          sym, count: v.count,
          avgScore: Math.round(v.totalScore / v.count),
          topSentiment,
          col: THEME_COLORS[i % THEME_COLORS.length],
        };
      })
      .sort((a, b) => b.count * b.avgScore - a.count * a.avgScore)
      .slice(0, 6);
  }, [items]);

  // Derive top themes
  const topThemes = useMemo<ThemeMeta[]>(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      for (const th of item.themes) {
        map.set(th, (map.get(th) ?? 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([name, count], i) => ({ name, count, col: THEME_COLORS[i % THEME_COLORS.length] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [items]);

  // Tier 1 signals
  const tier1 = items.filter((i) => i.signalTier === 1).slice(0, 4);

  // Source health
  const sources = feedData?.sources ?? [];
  const okCount = sources.filter((s) => s.ok).length;

  const secItems = items.filter((i) => i.sourceId.startsWith("sec")).slice(0, 3);

  return (
    <div className="anim-fade-up">
      {/* ── Top bar ──────────────────────────────────────── */}
      <div style={{ marginBottom: 16 }}>
        <RefreshControl
          isValidating={isValidating}
          isRefreshing={isRefreshing}
          lastRefreshed={lastRefreshed}
          refreshInterval={refreshInterval as any}
          cacheAge={cacheAge}
          tier1Count={feedData?.tier1Count}
          onRefresh={onRefresh}
          onIntervalChange={onIntervalChange as any}
        />
      </div>

      {/* ── Loading skeleton ──────────────────────────────── */}
      {isLoading && (
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          {[240, 300, 200].map((w) => (
            <div key={w} style={{
              height: 18, width: w, borderRadius: 6,
              background: "linear-gradient(90deg, var(--color-surface) 25%, var(--color-surface-2) 50%, var(--color-surface) 75%)",
              backgroundSize: "400% 100%",
              animation: "spin .7s linear infinite",
            }} />
          ))}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* ── Tier 1 Hidden Signals ────────────────────────── */}
        <div className="delay-0 anim-fade-up" style={card({ gridColumn: "1 / 3" })}>
          <SectionHdr title="⚡ Tier 1 Hidden Signals" subtitle="Highest-conviction opportunities — SEC filings, insider activity, M&A language" />
          {tier1.length === 0 && !isLoading && (
            <div style={{ padding: "20px 0", textAlign: "center" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-text-dim)" }}>
                {items.length === 0 ? "Refresh to load live signals" : "No Tier 1 signals in current feed — Tier 2 signals available in Intel Feed"}
              </span>
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
            {tier1.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectArticle?.(item)}
                className="item-new"
                style={{
                  ...card2(),
                  cursor: "pointer",
                  borderLeft: "3px solid var(--color-accent)",
                  transition: "border-color .18s, transform .15s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--color-accent)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, fontWeight: 700, color: item.sourceColor }}>
                    {item.source}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 800, color: "var(--color-accent)", lineHeight: 1 }}>
                    {item.signalScore}
                  </span>
                </div>
                <p style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.52, marginBottom: 8, color: "var(--color-text)" }}>
                  {item.title.slice(0, 90)}{item.title.length > 90 ? "…" : ""}
                </p>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center" }}>
                  <Badge score={item.sentScore} />
                  {item.signalTags.slice(0, 2).map((tag) => (
                    <span key={tag} className="tier-1" style={{
                      fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700,
                      letterSpacing: ".06em", padding: "2px 6px", borderRadius: 3,
                    }}>{tag}</span>
                  ))}
                  {item.tickers.slice(0, 2).map((t) => <TickerChip key={t} sym={t} />)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Trending Tickers ─────────────────────────────── */}
        <div className="delay-1 anim-fade-up" style={card()}>
          <SectionHdr title="Trending Tickers" subtitle="by mention count × signal score" />
          {topTickers.length === 0
            ? <EmptyState>Refresh to detect tickers</EmptyState>
            : topTickers.map((tk, i) => (
              <div key={tk.sym} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "9px 0",
                borderBottom: i < topTickers.length - 1 ? "1px solid var(--color-border)" : "none",
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 9, flexShrink: 0,
                  background: "var(--color-surface-2)", border: "1px solid var(--color-border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, fontWeight: 700, color: tk.col }}>{tk.sym}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--color-text)" }}>${tk.sym}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, color: "var(--color-accent)" }}>
                      {tk.avgScore}
                    </span>
                  </div>
                  <div style={{ height: 3, background: "var(--color-border)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", background: tk.col, borderRadius: 2,
                      width: `${Math.min((tk.count / (topTickers[0]?.count || 1)) * 100, 100)}%`,
                      transformOrigin: "left", animation: "barGrow .9s cubic-bezier(.22,1,.36,1) both",
                    }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)" }}>
                      {tk.count} {tk.count === 1 ? "mention" : "mentions"}
                    </span>
                    <Badge score={tk.topSentiment === "bullish" ? 0.8 : tk.topSentiment === "bearish" ? -0.5 : 0} />
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* ── Trending Themes ──────────────────────────────── */}
        <div className="delay-2 anim-fade-up" style={card()}>
          <SectionHdr title="Trending Themes" subtitle="by article frequency across all sources" />
          {topThemes.length === 0
            ? <EmptyState>Refresh to detect themes</EmptyState>
            : topThemes.map((th, i) => (
              <div key={th.name} style={{ marginBottom: i < topThemes.length - 1 ? 16 : 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: "var(--color-text)" }}>{th.name}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, color: th.col }}>
                    {th.count}
                  </span>
                </div>
                <div className="vel-track">
                  <div className="vel-fill" style={{
                    width: `${Math.min((th.count / (topThemes[0]?.count || 1)) * 100, 100)}%`,
                    background: th.col, boxShadow: `0 0 5px ${th.col}55`,
                  }} />
                </div>
              </div>
            ))}

          {/* ── Source health ──────────────────────────────── */}
          {sources.length > 0 && (
            <>
              <hr style={{ border: "none", borderTop: "1px solid var(--color-border)", margin: "18px 0 14px" }} />
              <SectionHdr title="Source Health" subtitle={`${okCount}/${sources.length} active`} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {sources.map((s) => (
                  <div
                    key={s.id}
                    title={s.error ?? `${s.itemCount} articles fetched`}
                    style={{
                      fontFamily: "var(--font-mono)", fontSize: 9, padding: "3px 8px",
                      borderRadius: 5, border: "1px solid var(--color-border)",
                      color:      s.ok ? "var(--color-green)"   : "var(--color-red)",
                      background: s.ok ? "var(--color-green-dim)" : "var(--color-red-dim)",
                    }}
                  >
                    {s.ok ? "✓" : "✗"} {s.name}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ── SEC Live Feed ─────────────────────────────────── */}
        <div className="delay-3 anim-fade-up" style={card({ gridColumn: "1 / 3" })}>
          <SectionHdr title="SEC EDGAR Live" subtitle="Real-time 8-K events and Form 4 insider transactions — highest signal priority" />
          {secItems.length === 0
            ? <EmptyState>SEC items appear here after refresh — Form 4 insider transactions and 8-K material events</EmptyState>
            : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                {secItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      ...card2(),
                      cursor: "pointer", borderLeft: "3px solid var(--color-blue)",
                      transition: "border-color .18s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-blue)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)"; }}
                  >
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, color: "var(--color-blue)", marginBottom: 6 }}>
                      {item.source}
                    </div>
                    <p style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.52, color: "var(--color-text)", marginBottom: 8 }}>
                      {item.title.slice(0, 80)}{item.title.length > 80 ? "…" : ""}
                    </p>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                      {item.signalTags.slice(0, 2).map((tag) => (
                        <span key={tag} className="tier-2" style={{
                          fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700,
                          letterSpacing: ".06em", padding: "2px 6px", borderRadius: 3,
                        }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
        {/* ── T1 Signal Momentum Chart ──────────────────────── */}
        {(items.filter((i) => i.signalTier === 1).length > 0) && (
          <div className="delay-1 anim-fade-up" style={{ gridColumn: "1 / 3" }}>
            <T1SignalChart items={items} />
          </div>
        )}

      </div>
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────────────── */
function SectionHdr({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
      <span style={{
        fontFamily: "var(--font-sans)", fontSize: 11, fontWeight: 800,
        letterSpacing: ".09em", textTransform: "uppercase", color: "var(--color-text-dim)",
      }}>{title}</span>
      {subtitle && (
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-dim)" }}>
          {subtitle}
        </span>
      )}
    </div>
  );
}
function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-text-dim)", padding: "12px 0" }}>
      {children}
    </p>
  );
}
