// RSS / Atom feed source registry
// authority: 0–100 multiplied against signal score. SEC is highest.
// category: affects theming and grouping in UI.

export interface SourceConfig {
  id:        string;
  name:      string;
  url:       string;
  authority: number;   // 0–100
  category:  "news" | "social" | "sec" | "analysis" | "sector";
  color:     string;
  timeout:   number;   // ms
  userAgent: string;
  notes?:    string;
}

export const SOURCES: SourceConfig[] = [
  // ── SEC EDGAR (highest authority – primary hidden signal source) ────────
  {
    id: "sec-8k",
    name: "SEC EDGAR 8-K",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=8-K&dateb=&owner=include&count=40&output=atom",
    authority: 100,
    category: "sec",
    color: "#1460AF",
    timeout: 8000,
    userAgent: "InvestmentCompass/2.0 (research bot)",
    notes: "Material events — highest-value hidden signals",
  },
  {
    id: "sec-form4",
    name: "SEC Form 4 (Insider)",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=4&dateb=&owner=include&count=40&output=atom",
    authority: 100,
    category: "sec",
    color: "#1460AF",
    timeout: 8000,
    userAgent: "InvestmentCompass/2.0 (research bot)",
    notes: "Insider transactions — most valuable hidden signal",
  },
  {
    id: "sec-13d",
    name: "SEC 13D (Activist)",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=SC+13D&dateb=&owner=include&count=20&output=atom",
    authority: 95,
    category: "sec",
    color: "#1460AF",
    timeout: 8000,
    userAgent: "InvestmentCompass/2.0 (research bot)",
    notes: "Activist investor positions >5%",
  },

  // ── Financial News ──────────────────────────────────────────────────────
  {
    id: "cnbc-markets",
    name: "CNBC Markets",
    url: "https://www.cnbc.com/id/20910258/device/rss/rss.html",
    authority: 80,
    category: "news",
    color: "#003087",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "cnbc-investing",
    name: "CNBC Investing",
    url: "https://www.cnbc.com/id/15839069/device/rss/rss.html",
    authority: 80,
    category: "news",
    color: "#003087",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "marketwatch",
    name: "MarketWatch",
    url: "https://feeds.marketwatch.com/marketwatch/topstories/",
    authority: 78,
    category: "news",
    color: "#CF2027",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "reuters-business",
    name: "Reuters Business",
    url: "https://feeds.reuters.com/reuters/businessNews",
    authority: 85,
    category: "news",
    color: "#FF7903",
    timeout: 7000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "nyt-business",
    name: "NYT Business",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
    authority: 82,
    category: "news",
    color: "#000000",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "yahoo-finance",
    name: "Yahoo Finance",
    url: "https://finance.yahoo.com/news/rssindex",
    authority: 72,
    category: "news",
    color: "#6001D2",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "investing-equities",
    name: "Investing.com",
    url: "https://www.investing.com/rss/news_301.rss",
    authority: 70,
    category: "news",
    color: "#E74C3C",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "benzinga",
    name: "Benzinga",
    url: "https://www.benzinga.com/feed",
    authority: 68,
    category: "news",
    color: "#00B4D8",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },

  // ── Analysis / Research ─────────────────────────────────────────────────
  {
    id: "seeking-alpha",
    name: "Seeking Alpha",
    url: "https://seekingalpha.com/feed.xml",
    authority: 65,
    category: "analysis",
    color: "#F6921E",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "motley-fool",
    name: "The Motley Fool",
    url: "https://www.fool.com/feeds/index.aspx",
    authority: 60,
    category: "analysis",
    color: "#C8102E",
    timeout: 6000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },

  // ── Social / Reddit (early signal detection) ────────────────────────────
  {
    id: "reddit-investing",
    name: "r/investing",
    url: "https://www.reddit.com/r/investing/top/.rss?t=day",
    authority: 45,
    category: "social",
    color: "#FF4500",
    timeout: 5000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "reddit-wsb",
    name: "r/wallstreetbets",
    url: "https://www.reddit.com/r/wallstreetbets/hot/.rss",
    authority: 40,
    category: "social",
    color: "#FF4500",
    timeout: 5000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },
  {
    id: "reddit-stocks",
    name: "r/stocks",
    url: "https://www.reddit.com/r/stocks/top/.rss?t=day",
    authority: 42,
    category: "social",
    color: "#FF4500",
    timeout: 5000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
  },

  // ── Sector-specific ─────────────────────────────────────────────────────
  {
    id: "ars-technica",
    name: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/technology-lab",
    authority: 62,
    category: "sector",
    color: "#F46920",
    timeout: 5000,
    userAgent: "Mozilla/5.0 (compatible; InvestmentCompass/2.0)",
    notes: "Tech sector early signals",
  },
];

/** Map sourceId → SourceConfig for O(1) lookup */
export const SOURCE_MAP: Record<string, SourceConfig> = Object.fromEntries(
  SOURCES.map((s) => [s.id, s])
);
