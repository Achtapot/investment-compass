/**
 * Database operations for Investment Compass.
 * All functions gracefully degrade if Supabase is not configured.
 */

import { createServiceClient } from "@/lib/supabase-server";
import type { ProcessedFeedItem, SourceStatus } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// Feed items
// ─────────────────────────────────────────────────────────────────────────────

export async function upsertFeedItems(items: ProcessedFeedItem[]): Promise<void> {
  const supabase = createServiceClient();
  if (!supabase || items.length === 0) return;

  const rows = items.map((i) => ({
    id:           i.id,
    title:        i.title,
    summary:      i.summary || null,
    url:          i.url,
    source:       i.source,
    source_id:    i.sourceId,
    source_color: i.sourceColor,
    published_at: new Date(i.publishedAt).toISOString(),
    fetched_at:   new Date(i.fetchedAt).toISOString(),
    tickers:      i.tickers,
    themes:       i.themes,
    signal_score: i.signalScore,
    signal_tier:  i.signalTier,
    signal_tags:  i.signalTags,
    sentiment:    i.sentiment,
    sent_score:   i.sentScore,
  }));

  const { error } = await supabase
    .from("feed_items")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: false });

  if (error) console.error("[DB] upsertFeedItems:", error.message);
}

export async function getRecentFeedItems(
  limit = 100
): Promise<ProcessedFeedItem[]> {
  const supabase = createServiceClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("feed_items")
    .select("*")
    .order("signal_tier",  { ascending: true })
    .order("signal_score", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[DB] getRecentFeedItems:", error.message);
    return [];
  }

  return (data ?? []).map((r) => ({
    id:          r.id,
    title:       r.title,
    summary:     r.summary ?? "",
    url:         r.url,
    source:      r.source,
    sourceId:    r.source_id,
    sourceColor: r.source_color ?? "#6B7280",
    publishedAt: new Date(r.published_at).getTime(),
    fetchedAt:   new Date(r.fetched_at).getTime(),
    tickers:     r.tickers ?? [],
    themes:      r.themes  ?? [],
    signalScore: r.signal_score,
    signalTier:  r.signal_tier,
    signalTags:  r.signal_tags ?? [],
    sentiment:   r.sentiment,
    sentScore:   r.sent_score,
    isNew:       false,
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Signal history (for T1 charts)
// ─────────────────────────────────────────────────────────────────────────────

export async function recordSignalSnapshot(
  items: ProcessedFeedItem[]
): Promise<void> {
  const supabase = createServiceClient();
  if (!supabase || items.length === 0) return;

  // Group by ticker and compute aggregate scores
  const tickerMap = new Map<
    string,
    { totalScore: number; count: number; sentiment: string; sentScore: number }
  >();

  for (const item of items) {
    for (const ticker of item.tickers) {
      const existing = tickerMap.get(ticker) ?? {
        totalScore: 0, count: 0, sentiment: "neutral", sentScore: 0,
      };
      tickerMap.set(ticker, {
        totalScore:  existing.totalScore + item.signalScore,
        count:       existing.count + 1,
        sentiment:   item.sentiment,
        sentScore:   item.sentScore,
      });
    }
  }

  const rows = Array.from(tickerMap.entries()).map(([ticker, v]) => ({
    ticker,
    score:     Math.round(v.totalScore / v.count),
    mentions:  v.count,
    sentiment: v.sentiment,
    sent_score: v.sentScore,
    recorded_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from("signal_history").insert(rows);
  if (error) console.error("[DB] recordSignalSnapshot:", error.message);
}

export interface SignalHistoryPoint {
  ticker:      string;
  score:       number;
  mentions:    number;
  recordedAt:  number;
}

export async function getSignalHistory(
  tickers: string[],
  hours = 24
): Promise<SignalHistoryPoint[]> {
  const supabase = createServiceClient();
  if (!supabase || tickers.length === 0) return [];

  const since = new Date(Date.now() - hours * 3_600_000).toISOString();

  const { data, error } = await supabase
    .from("signal_history")
    .select("ticker, score, mentions, recorded_at")
    .in("ticker", tickers)
    .gte("recorded_at", since)
    .order("recorded_at", { ascending: true });

  if (error) {
    console.error("[DB] getSignalHistory:", error.message);
    return [];
  }

  return (data ?? []).map((r) => ({
    ticker:     r.ticker,
    score:      r.score,
    mentions:   r.mentions,
    recordedAt: new Date(r.recorded_at).getTime(),
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Source health
// ─────────────────────────────────────────────────────────────────────────────

export async function recordSourceHealth(sources: SourceStatus[]): Promise<void> {
  const supabase = createServiceClient();
  if (!supabase || sources.length === 0) return;

  const rows = sources.map((s) => ({
    source_id:   s.id,
    source_name: s.name,
    is_ok:       s.ok,
    item_count:  s.itemCount,
    error_msg:   s.error ?? null,
    checked_at:  new Date().toISOString(),
  }));

  const { error } = await supabase.from("source_health").insert(rows);
  if (error) console.error("[DB] recordSourceHealth:", error.message);
}
