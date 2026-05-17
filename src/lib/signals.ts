import type { RawFeedItem, ProcessedFeedItem, SignalTier, Sentiment } from "@/types";
import type { SourceConfig } from "@/lib/sources";
import { SOURCE_MAP } from "@/lib/sources";

// ─────────────────────────────────────────────────────────────────────────────
// Signal keyword tables
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Tier 1 — Hidden / invisible signals most investors miss.
 * These often precede large moves by hours or days.
 */
const TIER1: [string, number, string][] = [
  // SEC insider filings (real-time edge)
  ["form 4",                   22, "Insider Filing"],
  ["insider buying",           26, "Insider Buying"],
  ["insider purchase",         26, "Insider Buying"],
  ["director bought",          22, "Insider Buying"],
  ["officer bought",           22, "Insider Buying"],
  ["ceo bought",               26, "Insider Buying"],
  ["cfo bought",               24, "Insider Buying"],
  ["insider bought",           26, "Insider Buying"],
  // M&A early-stage language
  ["exploring strategic",      24, "M&A Signal"],
  ["strategic alternatives",   24, "M&A Signal"],
  ["received unsolicited",     28, "Takeover Signal"],
  ["going private",            26, "Going Private"],
  ["management buyout",        26, "MBO Signal"],
  ["activist stake",           22, "Activist Investor"],
  ["activist investor",        20, "Activist Investor"],
  ["5% ownership",             18, "Block Ownership"],
  ["acquired a stake",         20, "Stake Acquired"],
  // Hidden contract signals
  ["sole source contract",     22, "Government Contract"],
  ["government contract",      18, "Government Contract"],
  ["defense contract",         20, "Defense Contract"],
  ["awarded contract",         16, "Contract Win"],
  ["billion contract",         22, "Large Contract"],
  ["million contract",         16, "Contract Win"],
  // SEC 8-K material events
  ["material event",           18, "SEC 8-K Event"],
  ["8-k filing",               16, "SEC 8-K Event"],
  // FDA hidden signals
  ["breakthrough therapy",     24, "FDA Fast-Track"],
  ["orphan drug",              20, "FDA Orphan Drug"],
  ["fast track designation",   22, "FDA Fast-Track"],
  ["fda approval",             20, "FDA Approval"],
  ["fda approved",             20, "FDA Approval"],
  ["priority review",          18, "FDA Priority"],
  // Options / dark pool proxies
  ["unusual options",          22, "Options Alert"],
  ["call options surge",       20, "Options Alert"],
  ["dark pool",                20, "Darkpool Activity"],
  ["block purchase",           18, "Block Trade"],
  // Short squeeze setup
  ["short squeeze",            20, "Short Squeeze"],
  ["short interest high",      16, "Short Squeeze Setup"],
  ["heavily shorted",          16, "Short Squeeze Setup"],
  ["days to cover",            14, "Short Metrics"],
];

/**
 * Tier 2 — High-value public signals. Well-known but still actionable.
 */
const TIER2: [string, number, string][] = [
  ["beat expectations",        14, "Earnings Beat"],
  ["exceeded estimates",       14, "Earnings Beat"],
  ["blowout quarter",          16, "Earnings Beat"],
  ["record revenue",           12, "Record Revenue"],
  ["record earnings",          12, "Record Earnings"],
  ["raised guidance",          16, "Raised Guidance"],
  ["raised full-year",         14, "Raised Guidance"],
  ["analyst upgrade",          14, "Analyst Upgrade"],
  ["price target raised",      12, "Target Raised"],
  ["buy rating initiated",     12, "New Coverage"],
  ["initiate coverage",        14, "New Coverage"],
  ["partnership agreement",    12, "Partnership"],
  ["strategic partnership",    14, "Partnership"],
  ["licensing agreement",      12, "License Deal"],
  ["joint venture",            12, "JV Formed"],
  ["new product launch",       10, "Product Launch"],
  ["commercial launch",        12, "Commercial Launch"],
  ["patent granted",           12, "Patent Win"],
  ["ipo",                      12, "IPO Signal"],
  ["spinoff",                  14, "Spinoff"],
  ["dividend increase",        12, "Dividend Increase"],
  ["share buyback",            10, "Buyback"],
  ["stock buyback",            10, "Buyback"],
  ["merger agreement",         18, "Merger"],
  ["acquisition announced",    18, "Acquisition"],
];

/**
 * Tier 3 — Contextual signals worth tracking.
 */
const TIER3: [string, number, string][] = [
  ["earnings",                  6, "Earnings"],
  ["quarterly results",         6, "Quarterly Results"],
  ["revenue growth",            6, "Revenue Growth"],
  ["guidance",                  5, "Guidance"],
  ["upgrade",                   8, "Rating Change"],
  ["downgrade",                 6, "Rating Change"],
  ["new ceo",                   8, "Leadership Change"],
  ["hired",                     5, "Hiring"],
  ["expansion",                 5, "Expansion"],
  ["artificial intelligence",   6, "AI Sector"],
  ["semiconductor",             6, "Semis Sector"],
  ["quantum computing",         8, "Quantum Sector"],
  ["nuclear",                   7, "Nuclear Sector"],
  ["photonics",                 8, "Photonics Sector"],
  ["robotics",                  6, "Robotics Sector"],
  ["battery",                   6, "Battery Tech"],
  ["ev ",                       5, "EV Sector"],
  ["biotech",                   5, "Biotech Sector"],
  ["clinical trial",            8, "Clinical Trial"],
  ["phase 3",                   10, "Phase 3 Trial"],
];

/**
 * Bearish signals (reduce score and flag negative sentiment).
 */
const BEARISH: [string, number, string][] = [
  ["missed estimates",         -14, "Earnings Miss"],
  ["below expectations",       -12, "Earnings Miss"],
  ["lowered guidance",         -16, "Guidance Cut"],
  ["cut guidance",             -14, "Guidance Cut"],
  ["revenue decline",          -12, "Revenue Decline"],
  ["insider selling",          -12, "Insider Selling"],
  ["ceo resigned",             -16, "Leadership Exit"],
  ["cfo resigned",             -14, "Leadership Exit"],
  ["sec investigation",        -20, "SEC Investigation"],
  ["class action lawsuit",     -16, "Lawsuit Filed"],
  ["fraud",                    -20, "Fraud Alert"],
  ["bankruptcy",               -22, "Bankruptcy"],
  ["chapter 11",               -22, "Bankruptcy"],
  ["default",                  -18, "Debt Default"],
  ["fda rejected",             -20, "FDA Rejection"],
  ["recall",                   -14, "Product Recall"],
  ["delisted",                 -20, "Delisting Risk"],
  ["layoffs",                  -10, "Layoffs"],
  ["restructuring charge",     -12, "Restructuring"],
];

// ─────────────────────────────────────────────────────────────────────────────
// Ticker extraction
// ─────────────────────────────────────────────────────────────────────────────

/** Words that pattern-match as tickers but aren't */
const TICKER_BLACKLIST = new Set([
  "THE", "AND", "FOR", "ARE", "BUT", "NOT", "YOU", "ALL", "CAN", "HAS",
  "HER", "WAS", "ONE", "OUR", "OUT", "DAY", "GET", "HIM", "HIS", "HOW",
  "ITS", "MAY", "NEW", "NOW", "OLD", "OWN", "PUT", "SAY", "SHE", "TOO",
  "USE", "WAY", "WHO", "OIL", "GAS", "CEO", "CFO", "IPO", "ETF", "SEC",
  "FDA", "DOJ", "FTC", "FCC", "DOD", "GDP", "CPI", "PPI", "USA", "USD",
  "EUR", "GBP", "JPY", "CNY", "CHF", "CAD", "AI",  "IT",  "US",  "UK",
  "EU",  "UN",  "TV",  "OK",  "NO",  "OR",  "OF",  "AT",  "IN",  "ON",
  "AN",  "BE",  "BY",  "DO",  "GO",  "IF",  "IS",  "TO",  "UP",  "WE",
  "AS",  "ME",  "MY",  "VS",  "BUY", "SELL","HOLD","LONG","RISK","HIGH",
  "LOW", "TOP", "MAX", "MIN", "AGO", "INC", "LLC", "LTD", "RPC", "AMP",
  "API", "APP", "NET", "WEB", "iOS", "DNS", "ISP", "ATM", "PIN", "SIM",
  "NLP", "NER", "ESG", "NAV", "EPS", "P/E", "ROI", "IRR", "DCF",
]);

export function extractTickers(text: string): string[] {
  const found = new Set<string>();
  const patterns = [
    /\$([A-Z]{1,5})\b/g,
    /\b([A-Z]{2,5})(?=\s+(?:stock|shares?|equity|Inc\.?|Corp\.?|shares rose|shares fell|soared|plunged))/g,
    /(?:NYSE|NASDAQ|AMEX|OTC):\s*([A-Z]{1,5})/gi,
    /ticker(?:\s+symbol)?[:\s]+([A-Z]{1,5})\b/gi,
    /\(([A-Z]{2,5})\)(?:\s+(?:rose|fell|soared|plunged|surged|jumped|dropped))/g,
  ];

  for (const pat of patterns) {
    let m: RegExpExecArray | null;
    const re = new RegExp(pat.source, pat.flags);
    while ((m = re.exec(text)) !== null) {
      const sym = m[1].toUpperCase();
      if (sym.length >= 2 && sym.length <= 5 && !TICKER_BLACKLIST.has(sym)) {
        found.add(sym);
      }
    }
  }
  return Array.from(found).slice(0, 8); // cap at 8 per article
}

// ─────────────────────────────────────────────────────────────────────────────
// Theme extraction
// ─────────────────────────────────────────────────────────────────────────────

const THEME_KEYWORDS: [string, string][] = [
  ["artificial intelligence|machine learning|deep learning|llm|gpt|openai", "AI"],
  ["semiconductor|chip|foundry|wafer|fab|tsmc|asml", "Semiconductors"],
  ["photonics|optical|laser|lidar|transceiver|interposer", "Photonics"],
  ["quantum computing|quantum computer|qubit|quantum error", "Quantum Computing"],
  ["nuclear|reactor|microreactor|fusion|fission|smr", "Nuclear Energy"],
  ["solid.state battery|lithium|battery storage|ev battery", "Battery Tech"],
  ["robotics|humanoid|automation|robot|autonomous", "Robotics"],
  ["biotech|pharmaceutical|clinical trial|drug approval|fda", "Biotech/Pharma"],
  ["defense|military|pentagon|darpa|aerospace|lockheed", "Defense"],
  ["clean energy|solar|wind|renewable|grid storage", "Clean Energy"],
  ["cybersecurity|ransomware|data breach|zero.day", "Cybersecurity"],
  ["real estate|reit|commercial property", "Real Estate"],
  ["crypto|bitcoin|ethereum|blockchain|defi", "Crypto/Blockchain"],
];

export function extractThemes(text: string): string[] {
  const lc = text.toLowerCase();
  const found: string[] = [];
  for (const [pattern, theme] of THEME_KEYWORDS) {
    if (new RegExp(pattern).test(lc)) found.push(theme);
  }
  return found.slice(0, 3);
}

// ─────────────────────────────────────────────────────────────────────────────
// Article scoring
// ─────────────────────────────────────────────────────────────────────────────

interface ArticleScore {
  score:      number;
  tier:       SignalTier;
  tags:       string[];
  sentiment:  Sentiment;
  sentScore:  number;
}

export function scoreArticle(
  item: RawFeedItem,
  authorityMultiplier: number
): ArticleScore {
  const text = `${item.title} ${item.description}`.toLowerCase();

  let bullishRaw = 0;
  let bearishRaw = 0;
  const tags: string[] = [];

  // Tier 1
  let t1Points = 0;
  for (const [kw, pts, label] of TIER1) {
    if (text.includes(kw)) { t1Points += pts; tags.push(label); }
  }

  // Tier 2
  let t2Points = 0;
  for (const [kw, pts, label] of TIER2) {
    if (text.includes(kw)) { t2Points += pts; tags.push(label); }
  }

  // Tier 3
  let t3Points = 0;
  for (const [kw, pts, label] of TIER3) {
    if (text.includes(kw)) { t3Points += pts; tags.push(label); }
  }

  // Bearish (can reduce score)
  let bearishPoints = 0;
  for (const [kw, pts, label] of BEARISH) {
    if (text.includes(kw)) { bearishPoints += pts; tags.push(label); }
  }

  bullishRaw  = t1Points + t2Points + t3Points;
  bearishRaw  = Math.abs(bearishPoints);
  const netPoints = bullishRaw + bearishPoints; // bearishPoints already negative

  // Authority multiplier (0.4–1.0 range → avoids zero-scoring high-authority sources)
  const authority = 0.4 + (authorityMultiplier / 100) * 0.6;
  const rawScore  = Math.max(0, netPoints) * authority;
  const score     = Math.min(100, Math.round(rawScore));

  // Determine tier
  const tier: SignalTier =
    t1Points >= 18 ? 1 :
    t2Points >= 14 || t1Points > 0 ? 2 :
    3;

  // Sentiment
  const sentiment: Sentiment =
    bullishRaw > bearishRaw + 6 ? "bullish" :
    bearishRaw > bullishRaw + 4 ? "bearish" :
    "neutral";

  // Normalised sentiment score -1..+1
  const total = bullishRaw + bearishRaw || 1;
  const sentScore = parseFloat(
    (((bullishRaw - bearishRaw) / total)).toFixed(2)
  );

  return { score, tier, tags: [...new Set(tags)].slice(0, 5), sentiment, sentScore };
}

// ─────────────────────────────────────────────────────────────────────────────
// Hash function for stable item IDs
// ─────────────────────────────────────────────────────────────────────────────

export function hashString(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

// ─────────────────────────────────────────────────────────────────────────────
// Main processing function
// ─────────────────────────────────────────────────────────────────────────────

const MINIMUM_SCORE_TO_INCLUDE = 4; // skip zero-signal noise

export function processItems(
  rawItems: RawFeedItem[],
  seenIds: Set<string>,
  now = Date.now()
): ProcessedFeedItem[] {
  const processed: ProcessedFeedItem[] = [];

  for (const raw of rawItems) {
    const id      = hashString(raw.link || raw.title);
    const source  = SOURCE_MAP[raw.sourceId];
    const auth    = source?.authority ?? 50;
    const scored  = scoreArticle(raw, auth);

    if (scored.score < MINIMUM_SCORE_TO_INCLUDE) continue;

    const pubTs = raw.pubDate
      ? new Date(raw.pubDate).getTime()
      : now;

    processed.push({
      id,
      title:       raw.title,
      summary:     raw.description,
      url:         raw.link,
      source:      raw.source,
      sourceId:    raw.sourceId,
      sourceColor: source?.color ?? "#6B7280",
      publishedAt: isNaN(pubTs) ? now : pubTs,
      fetchedAt:   now,
      tickers:     extractTickers(`${raw.title} ${raw.description}`),
      themes:      extractThemes(`${raw.title} ${raw.description}`),
      signalScore: scored.score,
      signalTier:  scored.tier,
      signalTags:  scored.tags,
      sentiment:   scored.sentiment,
      sentScore:   scored.sentScore,
      isNew:       !seenIds.has(id),
    });
  }

  // Sort: tier 1 first, then by score desc, then by date desc
  return processed.sort((a, b) => {
    if (a.signalTier !== b.signalTier) return a.signalTier - b.signalTier;
    if (b.signalScore !== a.signalScore) return b.signalScore - a.signalScore;
    return b.publishedAt - a.publishedAt;
  });
}
