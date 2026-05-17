"use client";

import { useMemo } from "react";
import type { FeedResponse, ProcessedFeedItem } from "@/types";
import { Badge }    from "@/components/ui/Badge";
import { Chip }     from "@/components/ui/Chip";

const COLORS = ["#96620A","#1460AF","#246024","#841E44","#4A2EA0","#0A6840","#A83E18","#14244A"];

interface RadarViewProps {
  feedData:  FeedResponse | undefined;
  isLoading: boolean;
  onGoFeed:  () => void;
}

interface TickerRow {
  sym:      string;
  count:    number;
  maxScore: number;
  avgScore: number;
  sentiment: string;
  sentScore: number;
  articles: ProcessedFeedItem[];
  col:      string;
}

export function RadarView({ feedData, isLoading, onGoFeed }: RadarViewProps) {
  const items = feedData?.items ?? [];

  const tickers = useMemo<TickerRow[]>(() => {
    const map = new Map<string, { scores: number[]; sents: number[]; articles: ProcessedFeedItem[] }>();
    for (const item of items) {
      for (const sym of item.tickers) {
        const e = map.get(sym) ?? { scores: [], sents: [], articles: [] };
        e.scores.push(item.signalScore);
        e.sents.push(item.sentScore);
        e.articles.push(item);
        map.set(sym, e);
      }
    }
    return Array.from(map.entries())
      .map(([sym, v], i) => ({
        sym, count: v.scores.length,
        maxScore: Math.max(...v.scores),
        avgScore: Math.round(v.scores.reduce((a, b) => a + b, 0) / v.scores.length),
        sentiment: v.sents.reduce((a, b) => a + b, 0) > 0.3 ? "bullish"
                 : v.sents.reduce((a, b) => a + b, 0) < -0.3 ? "bearish"
                 : "neutral",
        sentScore: parseFloat((v.sents.reduce((a, b) => a + b, 0) / v.sents.length).toFixed(2)),
        articles:  v.articles.sort((a, b) => b.signalScore - a.signalScore).slice(0, 5),
        col: COLORS[i % COLORS.length],
      }))
      .sort((a, b) => b.count * b.avgScore - a.count * a.avgScore)
      .slice(0, 20);
  }, [items]);

  if (isLoading) {
    return (
      <div className="anim-fade-in" style={{ display: "flex", justifyContent: "center", padding: "60px 0", gap: 12, alignItems: "center" }}>
        <span className="spinner" style={{ width: 20, height: 20 }} />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-text-dim)" }}>
          Building radar from live feeds…
        </span>
      </div>
    );
  }

  if (tickers.length === 0) {
    return (
      <div className="anim-fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 0", gap: 12 }}>
        <div style={{ fontSize: 28, opacity: .2 }}>◎</div>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-text-dim)" }}>
          No ticker signals detected yet
        </p>
        <button
          onClick={onGoFeed}
          style={{
            padding: "7px 18px", borderRadius: 8,
            background: "var(--color-accent-dim)",
            border: "1px solid color-mix(in srgb, var(--color-accent) 28%, transparent)",
            color: "var(--color-accent)",
            fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700,
            cursor: "pointer",
          }}
        >
          REFRESH INTEL FEED →
        </button>
      </div>
    );
  }

  const maxCount = tickers[0]?.count ?? 1;

  return (
    <div className="anim-fade-up">
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-dim)" }}>
          Tickers ranked by mention velocity × signal score
        </span>
        <Chip accent>{tickers.length} tickers tracked</Chip>
      </div>

      {tickers.map((tk, i) => (
        <div
          key={tk.sym}
          className={`delay-${Math.min(i, 5)} anim-fade-up`}
          style={{
            display: "flex", alignItems: "center", gap: 20,
            padding: "16px 22px",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 12, marginBottom: 10,
            boxShadow: "var(--color-shadow-sm)",
            transition: "border-color .18s, transform .15s, box-shadow .18s",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.borderColor = "var(--color-border-focus)";
            el.style.transform   = "translateY(-1px)";
            el.style.boxShadow   = "var(--color-shadow-md)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.borderColor = "var(--color-border)";
            el.style.transform   = "translateY(0)";
            el.style.boxShadow   = "var(--color-shadow-sm)";
          }}
        >
          {/* Symbol */}
          <div style={{ width: 120, flexShrink: 0 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 800, color: tk.col, letterSpacing: ".04em", lineHeight: 1 }}>
              ${tk.sym}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-dim)", marginTop: 3 }}>
              {tk.count} {tk.count === 1 ? "article" : "articles"}
            </div>
          </div>

          {/* Score */}
          <div style={{ width: 70, flexShrink: 0, textAlign: "center" }}>
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: 28, fontWeight: 800,
              color: tk.avgScore >= 50 ? "var(--color-accent)"
                   : tk.avgScore >= 25 ? "var(--color-blue)"
                   : "var(--color-text-dim)",
              lineHeight: 1,
            }}>{tk.avgScore}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)", marginTop: 2 }}>avg score</div>
          </div>

          {/* Mention bar */}
          <div style={{ flex: 1, minWidth: 100 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)" }}>MENTION VOLUME</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: tk.col, fontWeight: 600 }}>
                {Math.round((tk.count / maxCount) * 100)}% relative
              </span>
            </div>
            <div className="vel-track" style={{ height: 6, marginTop: 0 }}>
              <div className="vel-fill" style={{
                width: `${(tk.count / maxCount) * 100}%`,
                background: tk.col, boxShadow: `0 0 6px ${tk.col}55`,
              }} />
            </div>
          </div>

          {/* Latest headlines */}
          <div style={{ flex: 2, minWidth: 180 }}>
            {tk.articles.slice(0, 2).map((a, j) => (
              <div key={a.id} style={{
                fontSize: 11.5, lineHeight: 1.45, color: "var(--color-text-muted)",
                marginBottom: j === 0 ? 5 : 0, fontWeight: 500,
              }}>
                {a.title.slice(0, 70)}{a.title.length > 70 ? "…" : ""}
              </div>
            ))}
          </div>

          {/* Sentiment */}
          <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Badge score={tk.sentScore} />
            <svg width={13} height={13} viewBox="0 0 14 14" fill="none" style={{ color: "var(--color-text-dim)" }}>
              <path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
