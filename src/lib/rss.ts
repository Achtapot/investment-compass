import type { RawFeedItem } from "@/types";
import type { SourceConfig } from "@/lib/sources";

// ─────────────────────────────────────────────────────────────────────────────
// XML extraction utilities
// ─────────────────────────────────────────────────────────────────────────────

/** Extract the text content of an XML element (handles CDATA and plain text) */
function getField(xml: string, ...tags: string[]): string {
  for (const tag of tags) {
    // CDATA: <tag><![CDATA[...]]></tag>
    const cd = xml.match(
      new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`, "i")
    );
    if (cd) return cd[1].trim();

    // Plain text: <tag>...</tag>
    const pt = xml.match(
      new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i")
    );
    if (pt) return pt[1].trim();

    // Atom self-closing link: <link href="..." />
    if (tag === "link") {
      const lk = xml.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
      if (lk) return lk[1];
    }
  }
  return "";
}

/**
 * Multi-pass HTML cleaner.
 * Handles: HTML comments, script/style blocks, all HTML tags,
 * named and numeric HTML entities (including Reddit's &#32; spam),
 * then extracts the first meaningful plain-text sentence.
 */
function stripHtml(raw: string): string {
  if (!raw) return "";
  let t = raw;

  // Pass 1 — remove structural noise
  t = t.replace(/<!--[\s\S]*?-->/g, " ");               // HTML comments
  t = t.replace(/<script\b[\s\S]*?<\/script>/gi, " ");  // scripts
  t = t.replace(/<style\b[\s\S]*?<\/style>/gi, " ");    // styles
  t = t.replace(/<[^>]{0,2000}>/g, " ");                // all tags (bounded to avoid ReDoS)

  // Pass 2 — decode named entities
  t = t
    .replace(/&amp;/gi,  "&")
    .replace(/&lt;/gi,   "<")
    .replace(/&gt;/gi,   ">")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&#0*39;/g, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&hellip;/gi, "…")
    .replace(/&[a-z]{2,8};/gi, " ");   // catch-all remaining named entities

  // Pass 3 — decode numeric entities  (&#32; → space,  &#x20; → space, etc.)
  t = t
    .replace(/&#0*32;/g, " ")          // &#32; is a space — Reddit uses it as separator
    .replace(/&#(\d{1,6});/g, (_m, n) => {
      const code = parseInt(n, 10);
      return code > 31 && code < 0xFFFD ? String.fromCharCode(code) : " ";
    })
    .replace(/&#x([0-9a-fA-F]{1,6});/g, (_m, h) => {
      const code = parseInt(h, 16);
      return code > 31 && code < 0xFFFD ? String.fromCharCode(code) : " ";
    });

  // Pass 4 — strip any tags that appeared after entity decoding
  t = t.replace(/<[^>]{0,2000}>/g, " ");

  // Pass 5 — clean up whitespace and stray punctuation
  t = t
    .replace(/[|•·→←↑↓]+/g, " ")      // common RSS decorators
    .replace(/\s*\n\s*/g, " ")
    .replace(/\t+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Pass 6 — if the result looks like residual markup, return empty
  // (e.g., a string with mostly `<` `>` after decoding  means the source sent garbage)
  const tagRatio = (t.match(/[<>]/g) ?? []).length / Math.max(t.length, 1);
  if (tagRatio > 0.05) return ""; // >5% angle-brackets → discard

  return t;
}

/** Split XML text into individual item/entry blocks */
function splitBlocks(xml: string): string[] {
  // RSS 2.0 uses <item>, Atom uses <entry>
  const blocks: string[] = [];
  for (const tag of ["item", "entry"]) {
    const pattern = new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`, "gi");
    const matches = xml.match(pattern);
    if (matches && matches.length > blocks.length) {
      return matches;
    }
  }
  return blocks;
}

/** Parse a single item/entry block into a RawFeedItem */
function parseBlock(block: string, source: SourceConfig): RawFeedItem {
  const title = stripHtml(getField(block, "title"));
  const link  = getField(block, "link", "id", "guid");

  // Try fields in priority order; take the first that yields clean text
  const rawDesc = getField(block, "description", "summary", "content:encoded", "content");
  const cleaned = stripHtml(rawDesc);

  // Reddit embeds the actual article text inside a <p> inside <div class="md">
  // Try to extract just that text as a fallback if cleaned is empty
  let desc = cleaned;
  if (!desc) {
    const mdMatch = rawDesc.match(/<div[^>]*class=["'][^"']*md[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    if (mdMatch) desc = stripHtml(mdMatch[1]);
  }

  desc = desc.slice(0, 500); // cap at 500 characters

  const pubDate =
    getField(block, "pubDate", "published", "updated", "dc:date") ||
    new Date().toISOString();

  return { title, link, description: desc, pubDate, source: source.name, sourceId: source.id };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public fetcher
// ─────────────────────────────────────────────────────────────────────────────

export interface FetchResult {
  items:  RawFeedItem[];
  ok:     boolean;
  error?: string;
}

export async function fetchSource(source: SourceConfig): Promise<FetchResult> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), source.timeout);

    const res = await fetch(source.url, {
      headers: {
        "User-Agent": source.userAgent,
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
        "Cache-Control": "no-cache",
      },
      signal: controller.signal,
      next: { revalidate: 0 },
    });

    clearTimeout(timer);

    if (!res.ok) {
      return { items: [], ok: false, error: `HTTP ${res.status}` };
    }

    const xml = await res.text();
    const blocks = splitBlocks(xml);
    const items = blocks
      .map((b) => parseBlock(b, source))
      .filter((i) => i.title && i.link); // skip items without title or URL

    return { items, ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { items: [], ok: false, error: msg.slice(0, 120) };
  }
}
