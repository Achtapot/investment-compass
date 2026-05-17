"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import type { FeedResponse, RefreshIntervalMs } from "@/types";

const fetcher = async (url: string): Promise<FeedResponse> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export interface UseFeedResult {
  data:            FeedResponse | undefined;
  isLoading:       boolean;
  isValidating:    boolean;
  isRefreshing:    boolean;   // explicit manual-refresh indicator
  error:           Error | undefined;
  refreshInterval: RefreshIntervalMs;
  setRefreshInterval: (ms: RefreshIntervalMs) => void;
  refresh:         () => Promise<void>;
  lastRefreshed:   Date | null;
}

export const REFRESH_OPTIONS: { label: string; value: RefreshIntervalMs }[] = [
  { label: "1 min",  value: 60_000   },
  { label: "2 min",  value: 120_000  },
  { label: "5 min",  value: 300_000  },
  { label: "10 min", value: 600_000  },
  { label: "30 min", value: 1_800_000},
  { label: "Manual", value: 0        },
];

export function useFeed(
  initialInterval: RefreshIntervalMs = 300_000
): UseFeedResult {
  const [refreshInterval, setRefreshInterval] =
    useState<RefreshIntervalMs>(initialInterval);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [isRefreshing,  setIsRefreshing]  = useState(false);

  const { data, error, isLoading, isValidating, mutate } = useSWR<FeedResponse>(
    "/api/feed",
    fetcher,
    {
      refreshInterval: refreshInterval > 0 ? refreshInterval : undefined,
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 30_000,
      onSuccess: () => setLastRefreshed(new Date()),
    }
  );

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Pass an async updater so SWR keeps isValidating=true AND our own flag is set
      await mutate(
        async () => {
          const res = await fetch("/api/feed?refresh=true");
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<FeedResponse>;
        },
        { revalidate: false, populateCache: true }
      );
      setLastRefreshed(new Date());
    } finally {
      setIsRefreshing(false);
    }
  }, [mutate]);

  return {
    data, isLoading, isValidating, isRefreshing,
    error, refreshInterval, setRefreshInterval,
    refresh, lastRefreshed,
  };
}
