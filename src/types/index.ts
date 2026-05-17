// ─────────────────────────────────────────────────────────────────────────────
// Feed / API types
// ─────────────────────────────────────────────────────────────────────────────

export type SignalTier = 1 | 2 | 3;
export type Sentiment  = "bullish" | "bearish" | "neutral";

export interface RawFeedItem {
  title:       string;
  link:        string;
  description: string;
  pubDate:     string;
  source:      string;
  sourceId:    string;
}

export interface ProcessedFeedItem {
  id:          string;           // hash of link
  title:       string;
  summary:     string;
  url:         string;
  source:      string;
  sourceId:    string;
  sourceColor: string;
  publishedAt: number;           // Unix ms
  fetchedAt:   number;
  tickers:     string[];
  themes:      string[];
  signalScore: number;           // 0–100
  signalTier:  SignalTier;
  signalTags:  string[];         // matched keyword labels
  sentiment:   Sentiment;
  sentScore:   number;           // -1 to +1
  isNew:       boolean;          // first time seen in this session
}

export interface SourceStatus {
  id:           string;
  name:         string;
  ok:           boolean;
  itemCount:    number;
  fetchedAt:    number;
  error?:       string;
}

export interface FeedResponse {
  items:        ProcessedFeedItem[];
  sources:      SourceStatus[];
  fetchedAt:    number;           // when this batch was assembled
  cacheAge:     number;           // seconds since last actual fetch
  totalSignals: number;
  tier1Count:   number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Derived signal / radar types
// ─────────────────────────────────────────────────────────────────────────────

export interface SparkPoint { v: number; i: number; }

export interface TickerSignal {
  sym:        string;
  mentions:   number;
  avgScore:   number;
  sentiment:  Sentiment;
  sentScore:  number;
  velocity:   number;            // % change vs 24h avg
  sigma:      number;
  articles:   ProcessedFeedItem[];
  spark:      SparkPoint[];
  col:        string;
  chg:        number;
  price:      number;
}

export interface ThemeSignal {
  name:    string;
  vel:     number;
  count:   number;
  tickers: string[];
  col:     string;
}

export interface SignalsResponse {
  tickers: TickerSignal[];
  themes:  ThemeSignal[];
  topTier1: ProcessedFeedItem[];
}

// ─────────────────────────────────────────────────────────────────────────────
// UI types
// ─────────────────────────────────────────────────────────────────────────────

export type TabId = "overview" | "radar" | "feed" | "deep";
export interface TabConfig { id: TabId; label: string; badge?: number; }

export type ThemeId =
  | "alabaster" | "ivory"    | "dawn"   | "sand"    | "wheat"
  | "arctic"    | "cloud"    | "pearl"  | "slate"   | "lavender"
  | "sage"      | "mint"     | "rose"   | "citrus";

export interface ThemeOption {
  id:          ThemeId;
  name:        string;
  description: string;
  group:       "Warm" | "Cool" | "Natural" | "Bold";
  swatches:    [string, string];
}

export type RefreshIntervalMs = 60_000 | 120_000 | 300_000 | 600_000 | 1_800_000 | 0;

export interface NarrativeSection { label: string; body: string; }
