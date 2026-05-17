"use client";

import { useRouter } from "next/navigation";
import { useClock }       from "@/hooks/useClock";
import { ThemeSelector }  from "@/components/layout/ThemeSelector";
import { Chip }           from "@/components/ui/Chip";
import { useAuth }        from "@/contexts/AuthContext";

export function TopBar() {
  const clock  = useClock();
  const { user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 200,
      display: "flex", alignItems: "center", gap: 14, height: 54, padding: "0 24px",
      background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)",
      boxShadow: "var(--color-shadow-sm)",
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width:30, height:30, borderRadius:8, background:"var(--color-accent)",
          display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <span style={{ fontFamily:"var(--font-mono)", fontSize:11, fontWeight:800, color:"#fff" }}>IC</span>
        </div>
        <div>
          <div style={{ fontWeight:800, fontSize:14.5, letterSpacing:".02em", color:"var(--color-text)", lineHeight:1.2 }}>
            Investment Compass
          </div>
          <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--color-text-dim)", letterSpacing:".06em" }}>
            Narrative Intelligence Engine · v2.0
          </div>
        </div>
      </div>

      <div style={{ width:1, height:28, background:"var(--color-border)", marginLeft:4 }} />
      <Chip>17 sources</Chip>
      <Chip accent>⚡ Live signals</Chip>

      {/* Right side */}
      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:16 }}>
        {/* Live dot */}
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span className="live-dot" />
          <span style={{ fontFamily:"var(--font-mono)", fontSize:10, fontWeight:700, color:"var(--color-green)", letterSpacing:".08em" }}>LIVE</span>
        </div>

        {/* Clock */}
        {clock && (
          <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--color-text-dim)" }}>{clock}</span>
        )}

        {/* Theme selector */}
        <ThemeSelector />

        {/* User avatar + logout */}
        {user && (
          <div style={{ display:"flex", alignItems:"center", gap:10, paddingLeft:10,
            borderLeft:"1px solid var(--color-border)" }}>
            <div style={{ width:30, height:30, borderRadius:"50%", background:"var(--color-accent-dim)",
              border:"1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)",
              display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ fontFamily:"var(--font-mono)", fontSize:10, fontWeight:700,
                color:"var(--color-accent)" }}>{user.initials}</span>
            </div>
            <span style={{ fontSize:12.5, fontWeight:600, color:"var(--color-text-muted)", maxWidth:100,
              overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</span>
            <button onClick={handleLogout} style={{ background:"none", border:"none", cursor:"pointer",
              fontFamily:"var(--font-mono)", fontSize:10, color:"var(--color-text-dim)",
              letterSpacing:".06em", transition:"color .15s", padding:"4px 0" }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--color-red)")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--color-text-dim)")}>
              SIGN OUT
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
