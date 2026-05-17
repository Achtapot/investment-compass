import { NextRequest, NextResponse } from "next/server";
import { SOURCES } from "@/lib/sources";
import { fetchSource } from "@/lib/rss";
import { processItems } from "@/lib/signals";
import { upsertFeedItems, recordSignalSnapshot, recordSourceHealth } from "@/lib/db";
import type { FeedResponse, SourceStatus } from "@/types";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 min
const MAX_ITEMS    = 200;

interface AppCache {
  response:   FeedResponse | null;
  fetchedAt:  number;
  isFetching: boolean;
  seenIds:    Set<string>;
}

const cache: AppCache = {
  response: null, fetchedAt: 0, isFetching: false, seenIds: new Set(),
};

async function buildFeedResponse(): Promise<FeedResponse> {
  const now = Date.now();

  const settled = await Promise.allSettled(
    SOURCES.map((src) => fetchSource(src))
  );

  const statuses: SourceStatus[] = [];
  const allRaw = settled.flatMap((result, i) => {
    const src = SOURCES[i];
    if (result.status === "fulfilled" && result.value.ok) {
      statuses.push({ id: src.id, name: src.name, ok: true, itemCount: result.value.items.length, fetchedAt: now });
      return result.value.items;
    }
    const err = result.status === "fulfilled"
      ? result.value.error ?? "Unknown error"
      : String(result.reason);
    statuses.push({ id: src.id, name: src.name, ok: false, itemCount: 0, fetchedAt: now, error: err });
    return [];
  });

  const seenUrls = new Set<string>();
  const dedupedRaw = allRaw.filter((item) => {
    if (seenUrls.has(item.link)) return false;
    seenUrls.add(item.link);
    return true;
  });

  const processed = processItems(dedupedRaw, cache.seenIds, now).slice(0, MAX_ITEMS);
  for (const item of processed) cache.seenIds.add(item.id);

  // Persist to Supabase (fire-and-forget — don't block the response)
  Promise.all([
    upsertFeedItems(processed),
    recordSignalSnapshot(processed),
    recordSourceHealth(statuses),
  ]).catch((err) => console.error("[DB] persistence error:", err));

  const response: FeedResponse = {
    items:        processed,
    sources:      statuses,
    fetchedAt:    now,
    cacheAge:     0,
    totalSignals: processed.length,
    tier1Count:   processed.filter((i) => i.signalTier === 1).length,
  };
  return response;
}

function staleJson(cacheAgeMs: number): FeedResponse {
  return { ...(cache.response as FeedResponse), cacheAge: Math.round(cacheAgeMs / 1000) };
}
function emptyResponse(): FeedResponse {
  return { items: [], sources: [], fetchedAt: 0, cacheAge: 0, totalSignals: 0, tier1Count: 0 };
}

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "true";
  const ttlParam     = parseInt(req.nextUrl.searchParams.get("ttl") ?? "0", 10);
  const ttl          = ttlParam > 0 ? ttlParam * 1000 : CACHE_TTL_MS;
  const cacheAgeMs   = Date.now() - cache.fetchedAt;
  const isFresh      = cache.response !== null && cacheAgeMs < ttl;

  if (isFresh && !forceRefresh) {
    return NextResponse.json<FeedResponse>(staleJson(cacheAgeMs));
  }

  if (cache.isFetching) {
    return NextResponse.json<FeedResponse>(
      cache.response ? staleJson(cacheAgeMs) : emptyResponse()
    );
  }

  cache.isFetching = true;
  try {
    const response  = await buildFeedResponse();
    cache.response  = response;
    cache.fetchedAt = response.fetchedAt;
    return NextResponse.json<FeedResponse>(response);
  } catch (err) {
    console.error("[/api/feed]", err);
    return NextResponse.json<FeedResponse>(
      cache.response ? staleJson(cacheAgeMs) : emptyResponse(),
      cache.response ? undefined : { status: 500 }
    );
  } finally {
    cache.isFetching = false;
  }
}
