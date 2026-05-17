"use client";

import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import type { ProcessedFeedItem } from "@/types";

interface Props {
  items: ProcessedFeedItem[];
}

interface HistoryPoint {
  label:   string;
  [ticker: string]: number | string;
}

const TICKER_COLORS: Record<string, string> = {
  POET: "#B8750A", ARM: "#0D6E3F", SOUN: "#1A5AA8", IONQ: "#6B4FAF",
  OKLO: "#C45510", RXRX: "#7A8898", NVDA: "#76B900", TSLA: "#CC0000",
};
function tickerColor(sym: string, index: number): string {
  if (TICKER_COLORS[sym]) return TICKER_COLORS[sym];
  const palette = ["#B8750A","#0D6E3F","#1A5AA8","#6B4FAF","#C45510","#7A8898","#2E6E2E","#841E44"];
  return palette[index % palette.length];
}

const mn: React.CSSProperties = { fontFamily: "var(--font-mono)" };

export function T1SignalChart({ items }: Props) {
  const [chartData, setChartData] = useState<HistoryPoint[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [hasData,   setHasData]   = useState(false);

  // Get T1 tickers from current feed
  const t1Tickers = Array.from(
    new Set(items.filter((i) => i.signalTier === 1).flatMap((i) => i.tickers))
  ).slice(0, 8);

  useEffect(() => {
    if (t1Tickers.length === 0) return;

    setLoading(true);
    fetch(`/api/signals?tickers=${t1Tickers.join(",")}&hours=24`)
      .then((r) => r.json())
      .then(({ points }: { points: { ticker: string; score: number; recordedAt: number }[] }) => {
        if (!points.length) { setHasData(false); return; }

        // Group by 30-minute bucket
        const buckets = new Map<string, Record<string, number>>();
        for (const p of points) {
          const d   = new Date(p.recordedAt);
          const min = d.getMinutes() < 30 ? "00" : "30";
          const key = `${d.getHours().toString().padStart(2,"0")}:${min}`;
          const row = buckets.get(key) ?? {};
          // average if multiple points fall in the same bucket
          row[p.ticker] = row[p.ticker]
            ? Math.round((row[p.ticker] + p.score) / 2)
            : p.score;
          buckets.set(key, row);
        }

        const sorted = Array.from(buckets.entries())
          .sort(([a],[b]) => a.localeCompare(b))
          .map(([label, vals]) => ({ label, ...vals }));

        setChartData(sorted);
        setHasData(true);
      })
      .catch(() => setHasData(false))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t1Tickers.join(",")]);

  if (t1Tickers.length === 0) return null;

  return (
    <div style={{
      background: "var(--color-surface)", border: "1px solid var(--color-border)",
      borderRadius: 12, padding: 22, boxShadow: "var(--color-shadow-sm)",
    }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:18 }}>
        <div>
          <span style={{ fontFamily:"var(--font-sans)", fontSize:11, fontWeight:800,
            letterSpacing:".09em", textTransform:"uppercase", color:"var(--color-text-dim)" }}>
            ⚡ T1 Ticker Signal Momentum
          </span>
          <div style={{ ...mn, fontSize:10, color:"var(--color-text-dim)", marginTop:3 }}>
            Signal score over last 24 hours · one line per T1 ticker
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {t1Tickers.map((sym, i) => (
            <div key={sym} style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:10, height:3, borderRadius:2, background:tickerColor(sym, i) }} />
              <span style={{ ...mn, fontSize:10, color:"var(--color-text-muted)", fontWeight:600 }}>${sym}</span>
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div style={{ height:160, display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
          <span style={{ width:14, height:14, borderRadius:"50%",
            border:"2px solid var(--color-border)", borderTopColor:"var(--color-accent)",
            animation:"spin .7s linear infinite", display:"inline-block" }} />
          <span style={{ ...mn, fontSize:11, color:"var(--color-text-dim)" }}>Loading 24h history…</span>
          <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
        </div>
      )}

      {!loading && !hasData && (
        <div style={{ height:160, display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center", gap:8 }}>
          <div style={{ fontSize:22, opacity:.18 }}>◎</div>
          <p style={{ ...mn, fontSize:11, color:"var(--color-text-dim)", textAlign:"center" }}>
            No history yet — data points accumulate with each feed refresh.<br />
            Come back after a few refreshes to see the trend lines.
          </p>
        </div>
      )}

      {!loading && hasData && chartData.length > 0 && (
        <div style={{ height:180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top:4, right:4, left:-20, bottom:4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.6} vertical={false} />
              <XAxis dataKey="label" tick={{ fontFamily:"var(--font-mono)", fontSize:9, fill:"var(--color-text-dim)" }}
                tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontFamily:"var(--font-mono)", fontSize:9, fill:"var(--color-text-dim)" }}
                tickLine={false} axisLine={false} width={36} />
              <Tooltip
                contentStyle={{ background:"var(--color-surface)", border:"1px solid var(--color-border)",
                  borderRadius:6, fontFamily:"var(--font-mono)", fontSize:11, color:"var(--color-text)",
                  boxShadow:"var(--color-shadow-md)" }}
                formatter={(val, name) => [`${val}/100`, `$${name}`]}
              />
              {t1Tickers.map((sym, i) => (
                <Line key={sym} type="monotone" dataKey={sym}
                  stroke={tickerColor(sym, i)} strokeWidth={2}
                  dot={{ r:3, fill:tickerColor(sym, i), strokeWidth:0 }}
                  activeDot={{ r:5, fill:tickerColor(sym, i), stroke:"var(--color-surface)", strokeWidth:2 }}
                  connectNulls />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
