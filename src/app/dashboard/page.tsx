"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { TabId } from "@/types";
import { useAuth }       from "@/contexts/AuthContext";
import { useFeed }       from "@/hooks/useFeed";
import { TopBar }        from "@/components/layout/TopBar";
import { TabBar }        from "@/components/layout/TabBar";
import { OverviewView }  from "@/components/views/OverviewView";
import { RadarView }     from "@/components/views/RadarView";
import { FeedView }      from "@/components/views/FeedView";
import { DeepDiveView }  from "@/components/views/DeepDiveView";

const TABS = [
  { id: "overview" as TabId, label: "Overview"  },
  { id: "radar"    as TabId, label: "Radar"      },
  { id: "feed"     as TabId, label: "Intel Feed" },
  { id: "deep"     as TabId, label: "Deep Dive"  },
];

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/");
  }, [user, authLoading, router]);

  const {
    data, isLoading, isValidating, isRefreshing,
    lastRefreshed, refreshInterval, setRefreshInterval, refresh,
  } = useFeed(300_000);

  const handleGoRadar = useCallback(() => setActiveTab("radar"), []);
  const handleGoFeed  = useCallback(() => setActiveTab("feed"),  []);

  const sharedProps = {
    feedData: data, isLoading, isValidating, isRefreshing,
    lastRefreshed, refreshInterval, cacheAge: data?.cacheAge,
    onRefresh: refresh, onIntervalChange: setRefreshInterval,
  };

  const tabsWithBadges = TABS.map((t) =>
    t.id === "feed" && data?.totalSignals ? { ...t, badge: data.totalSignals } : t
  );

  if (authLoading || !user) {
    return (
      <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
        background:"var(--color-bg)" }}>
        <div style={{ width:20, height:20, borderRadius:"50%",
          border:"2px solid var(--color-border)", borderTopColor:"var(--color-accent)",
          animation:"spin .7s linear infinite" }} />
        <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", minHeight:"100vh" }}>
      <TopBar />
      <TabBar tabs={tabsWithBadges} activeTab={activeTab} onTabChange={setActiveTab} />
      <main style={{ flex:1, padding:"20px 24px 36px", overflowY:"auto",
        maxWidth:1440, width:"100%", margin:"0 auto" }}>
        {activeTab === "overview" && <OverviewView {...sharedProps} />}
        {activeTab === "radar"    && <RadarView feedData={data} isLoading={isLoading} onGoFeed={handleGoFeed} />}
        {activeTab === "feed"     && <FeedView {...sharedProps} />}
        {activeTab === "deep"     && <DeepDiveView feedData={data} onGoRadar={handleGoRadar} />}
      </main>
    </div>
  );
}
