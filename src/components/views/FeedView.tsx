"use client";

import { useState, useMemo } from "react";
import type { ProcessedFeedItem, FeedResponse, SignalTier, Sentiment } from "@/types";
import { RefreshControl } from "@/components/ui/RefreshControl";
import { Badge }          from "@/components/ui/Badge";
import { Chip, TickerChip } from "@/components/ui/Chip";

type FilterTier   = SignalTier | "all";
type FilterSent   = Sentiment  | "all";

interface FeedViewProps {
  feedData:     FeedResponse | undefined;
  isLoading:    boolean;
  isValidating: boolean;
  isRefreshing: boolean;
  lastRefreshed: Date | null;
  refreshInterval: number;
  cacheAge?:    number;
  onRefresh:    () => void;
  onIntervalChange: (ms: number) => void;
}

export function FeedView({
  feedData, isLoading, isValidating, lastRefreshed,
  refreshInterval, cacheAge, onRefresh, onIntervalChange,
}: FeedViewProps) {
  const [openId,     setOpenId]     = useState<string | null>(null);
  const [filterTier, setFilterTier] = useState<FilterTier>("all");
  const [filterSent, setFilterSent] = useState<FilterSent>("all");
  const [search,     setSearch]     = useState("");

  const items = feedData?.items ?? [];
  const sources = feedData?.sources ?? [];

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filterTier !== "all" && item.signalTier !== filterTier) return false;
      if (filterSent !== "all" && item.sentiment !== filterSent) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.tickers.some((t) => t.toLowerCase().includes(q)) ||
          item.themes.some((th) => th.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [items, filterTier, filterSent, search]);

  const sourcesOk  = sources.filter((s) => s.ok).length;
  const sourcesFail = sources.filter((s) => !s.ok).length;

  return (
    <div className="anim-fade-up">
      {/* ── Top controls ─────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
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
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)" }}>
            {sourcesOk} active · {sourcesFail} failed
          </span>
        </div>
      </div>

      {/* ── Filters ──────────────────────────────────────── */}
      <div style={{
        display: "flex", gap: 8, marginBottom: 14, alignItems: "center", flexWrap: "wrap",
        padding: "10px 14px", background: "var(--color-surface)",
        border: "1px solid var(--color-border)", borderRadius: 10,
        boxShadow: "var(--color-shadow-sm)",
      }}>
        {/* Search */}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ticker, keyword, theme…"
          style={{
            flex: "1 1 180px", minWidth: 160,
            background: "var(--color-surface-2)",
            border: "1px solid var(--color-border)",
            borderRadius: 7, padding: "6px 12px",
            fontFamily: "var(--font-sans)", fontSize: 13,
            color: "var(--color-text)",
            outline: "none", transition: "border-color .15s",
          }}
          onFocus={(e) => { (e.target as HTMLElement).style.borderColor = "var(--color-border-focus)"; }}
          onBlur={(e) => { (e.target as HTMLElement).style.borderColor = "var(--color-border)"; }}
        />

        {/* Tier filter */}
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)", whiteSpace: "nowrap" }}>TIER</span>
          {(["all", 1, 2, 3] as FilterTier[]).map((t) => (
            <FilterBtn key={t} active={filterTier === t} onClick={() => setFilterTier(t)}>
              {t === "all" ? "All" : `T${t}`}
            </FilterBtn>
          ))}
        </div>

        {/* Sentiment filter */}
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)", whiteSpace: "nowrap" }}>SENT</span>
          {(["all", "bullish", "bearish", "neutral"] as FilterSent[]).map((s) => (
            <FilterBtn key={s} active={filterSent === s} onClick={() => setFilterSent(s)}>
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1, 4) + "."}
            </FilterBtn>
          ))}
        </div>

        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-dim)", marginLeft: "auto", whiteSpace: "nowrap" }}>
          {filtered.length} / {items.length} articles
        </span>
      </div>

      {/* ── Loading state ─────────────────────────────────── */}
      {isLoading && (
        <div style={{ display: "flex", justifyContent: "center", padding: "48px 0", gap: 12, alignItems: "center" }}>
          <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2.5 }} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-text-dim)" }}>
            Fetching intelligence from {sources.length > 0 ? sources.length : "17"} sources…
          </span>
        </div>
      )}

      {/* ── Empty state ───────────────────────────────────── */}
      {!isLoading && filtered.length === 0 && (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "48px 0", gap: 10, color: "var(--color-text-dim)",
        }}>
          <div style={{ fontSize: 28, opacity: .25 }}>◎</div>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>
            {items.length === 0 ? "No signals detected yet — try refreshing" : "No articles match the current filters"}
          </p>
        </div>
      )}

      {/* ── Feed items ────────────────────────────────────── */}
      {filtered.map((item, i) => (
        <FeedCard
          key={item.id}
          item={item}
          index={i}
          open={openId === item.id}
          onToggle={() => setOpenId(openId === item.id ? null : item.id)}
        />
      ))}
    </div>
  );
}

/* ── FeedCard ────────────────────────────────────────────────────── */

function FeedCard({
  item, index, open, onToggle,
}: {
  item: ProcessedFeedItem;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const ago = timeAgo(item.publishedAt);
  const tierClass = `tier-${item.signalTier}`;

  // React 19: never mix border shorthand with borderLeft — use all four sides
  const edgeColor   = open ? "var(--color-border-focus)" : "var(--color-border)";
  const accentColor =
    item.signalTier === 1 ? "var(--color-accent)" :
    item.signalTier === 2 ? "var(--color-blue)"   : "var(--color-border)";

  return (
    <div
      className={`delay-${Math.min(index, 5)} anim-fade-up ${item.isNew ? "item-new" : ""}`}
      onClick={onToggle}
      style={{
        background:    "var(--color-surface)",
        borderTop:     `1px solid ${edgeColor}`,
        borderRight:   `1px solid ${edgeColor}`,
        borderBottom:  `1px solid ${edgeColor}`,
        borderLeft:    `3px solid ${accentColor}`,
        borderRadius: 10, padding: "14px 18px",
        marginBottom: 9, cursor: "pointer",
        boxShadow: open ? "var(--color-shadow-md)" : "var(--color-shadow-sm)",
        transition: "border-color .18s, box-shadow .18s",
      }}
      onMouseEnter={(e) => {
        if (!open) {
          const el = e.currentTarget as HTMLElement;
          el.style.borderTopColor    = "var(--color-border-focus)";
          el.style.borderRightColor  = "var(--color-border-focus)";
          el.style.borderBottomColor = "var(--color-border-focus)";
        }
      }}
      onMouseLeave={(e) => {
        if (!open) {
          const el = e.currentTarget as HTMLElement;
          el.style.borderTopColor    = "var(--color-border)";
          el.style.borderRightColor  = "var(--color-border)";
          el.style.borderBottomColor = "var(--color-border)";
        }
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
        {/* Left: source + time */}
        <div style={{ flexShrink: 0, width: 100 }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700,
            color: item.sourceColor, lineHeight: 1.3, wordBreak: "break-word",
          }}>{item.source}</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)", marginTop: 3 }}>{ago}</div>
        </div>

        {/* Center: title + tags */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.5, marginBottom: 8, color: "var(--color-text)" }}>
            {item.title}
          </p>

          {/* Expanded summary */}
          {open && (
            <p style={{
              fontSize: 13, lineHeight: 1.78, color: "var(--color-text-muted)",
              marginBottom: 12, paddingLeft: 14,
              borderLeft: "2px solid var(--color-accent)",
              fontWeight: 400,
            }}>
              {item.summary || "No summary available for this article."}
            </p>
          )}

          {/* Signal tags */}
          {open && item.signalTags.length > 0 && (
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
              {item.signalTags.map((tag) => (
                <span key={tag} className={tierClass} style={{
                  fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                  letterSpacing: ".06em", padding: "2px 7px", borderRadius: 4,
                }}>{tag}</span>
              ))}
            </div>
          )}

          {/* Score bar */}
          {open && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-dim)" }}>SIGNAL SCORE</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, color: "var(--color-accent)" }}>
                  {item.signalScore}/100
                </span>
              </div>
              <div className="score-track" style={{ height: 4 }}>
                <div className="score-fill" style={{
                  width: `${item.signalScore}%`,
                  background: item.signalScore >= 60 ? "var(--color-accent)"
                            : item.signalScore >= 30 ? "var(--color-blue)"
                            : "var(--color-text-dim)",
                }} />
              </div>
            </div>
          )}

          {/* Bottom row: badges + tickers + link */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <Badge score={item.sentScore} />
            {item.tickers.slice(0, 4).map((t) => <TickerChip key={t} sym={t} />)}
            {item.themes.slice(0, 2).map((th) => (
              <Chip key={th} style={{ fontSize: 9 }}>{th}</Chip>
            ))}
            {open && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600,
                  color: "var(--color-accent)", marginLeft: "auto",
                  textDecoration: "none",
                }}
              >
                Read full article →
              </a>
            )}
          </div>
        </div>

        {/* Right: score + tier + expand */}
        <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5 }}>
          <span style={{
            fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 800,
            color: item.signalScore >= 50 ? "var(--color-accent)"
                 : item.signalScore >= 25 ? "var(--color-blue)"
                 : "var(--color-text-dim)",
            lineHeight: 1,
          }}>{item.signalScore}</span>
          <span className={tierClass} style={{
            fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700,
            letterSpacing: ".07em", padding: "2px 6px", borderRadius: 3,
          }}>
            T{item.signalTier}
          </span>
          <svg width={13} height={13} viewBox="0 0 14 14" fill="none"
            style={{ color: "var(--color-text-dim)", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s", marginTop: 4 }}>
            <path d="M2.5 5L7 9.5L11.5 5" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────────────── */

function FilterBtn({
  children, active, onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 600,
        padding: "3px 9px", borderRadius: 5, border: "none", cursor: "pointer",
        background: active ? "var(--color-accent-dim)" : "var(--color-surface-2)",
        color:      active ? "var(--color-accent)"     : "var(--color-text-dim)",
        transition: "all .12s",
      }}
    >
      {children}
    </button>
  );
}

function timeAgo(ms: number): string {
  if (!ms) return "—";
  const diff = Date.now() - ms;
  if (diff < 60_000)     return "just now";
  if (diff < 3_600_000)  return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}
