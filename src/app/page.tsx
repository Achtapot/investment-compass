"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import type { ReactNode } from "react";

/* ─── Scroll-reveal ──────────────────────────────────────────────── */
function useReveal() {
  useEffect(() => {
    let obs: IntersectionObserver | null = null;

    const raf = requestAnimationFrame(() => {
      obs = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("icv");
              obs?.unobserve(e.target);
            }
          }),
        { threshold: 0.08, rootMargin: "0px 0px -60px 0px" }
      );
      document.querySelectorAll(".icr:not(.icv)").forEach((el) => obs!.observe(el));
    });

    return () => {
      cancelAnimationFrame(raf);
      obs?.disconnect();
    };
  }, []);
}

/* ─── Color palette (dark landing, not affected by dashboard theme) ─ */
const G = "#10B981";         // green accent
const GD = "rgba(16,185,129,0.12)";
const BG = "#030B14";
const BG2 = "#060F1C";
const SURF = "#0C1828";
const BD = "rgba(255,255,255,0.07)";
const TX = "#E2EAF4";
const MT = "#6B8299";
const DM = "#374557";
const GOLD = "#F59E0B";
const BLUE = "#3B82F6";
const mn: React.CSSProperties = { fontFamily: "'JetBrains Mono','Courier New',monospace" };

/* ─── Mock screenshots ───────────────────────────────────────────── */
function FeedMock() {
  const rows = [
    { src: "SEC EDGAR",  sc: 87, t: 1, col: "#1A5AA8", title: "Form 4: CEO buys 250K shares — $1.95M open-market purchase" },
    { src: "Reuters",    sc: 52, t: 2, col: "#FF7903", title: "Arm Holdings AI royalties beat estimates by 34% in Q3" },
    { src: "r/wsb",      sc: 38, t: 1, col: "#FF4500", title: "$IONQ: 15K call contracts at $10 strike, zero open interest" },
  ];
  return (
    <div style={{ background: "#FAF9F6", borderRadius: 12, padding: 14, width: "100%", maxWidth: 440, boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
        <span style={{ ...mn, fontSize:9, color:"#9A9088", letterSpacing:".08em" }}>INTEL FEED · 18 signals</span>
        <span style={{ ...mn, fontSize:9, color:"#0D6E3F", background:"rgba(13,110,63,.1)", padding:"2px 7px", borderRadius:4 }}>↻ live</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ background:"#fff", borderTop:"1px solid #E4DDD3", borderRight:"1px solid #E4DDD3",
          borderBottom:"1px solid #E4DDD3", borderLeft:`3px solid ${r.t===1?"#B8750A":"#1A5AA8"}`,
          borderRadius:8, padding:"10px 12px", marginBottom:i<2?8:0 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
            <span style={{ ...mn, fontSize:9, fontWeight:700, color:r.col }}>{r.src}</span>
            <span style={{ ...mn, fontSize:15, fontWeight:800, color:"#B8750A", lineHeight:1 }}>{r.sc}</span>
          </div>
          <p style={{ fontSize:11, fontWeight:700, color:"#1C1810", lineHeight:1.45, marginBottom:6 }}>{r.title.slice(0,52)}…</p>
          <div style={{ display:"flex", gap:5 }}>
            <span style={{ ...mn, fontSize:8, padding:"2px 6px", borderRadius:4, background:"rgba(13,110,63,.1)", color:"#0D6E3F", border:"1px solid rgba(13,110,63,.2)" }}>BULLISH</span>
            <span style={{ ...mn, fontSize:8, padding:"2px 6px", borderRadius:4, background:"rgba(184,117,10,.1)", color:"#B8750A", border:"1px solid rgba(184,117,10,.2)" }}>T{r.t}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function RadarMock() {
  const tks = [
    { sym:"POET", sc:87, pct:100, col:"#B8750A" },
    { sym:"ARM",  sc:52, pct:70,  col:"#0D6E3F" },
    { sym:"IONQ", sc:44, pct:58,  col:"#1A5AA8" },
    { sym:"OKLO", sc:38, pct:46,  col:"#6B4FAF" },
  ];
  return (
    <div style={{ background:"#FAF9F6", borderRadius:12, padding:14, width:"100%", maxWidth:440, boxShadow:"0 24px 64px rgba(0,0,0,0.5)" }}>
      <div style={{ ...mn, fontSize:9, color:"#9A9088", letterSpacing:".08em", marginBottom:12 }}>RADAR · 6 tickers · &gt;2σ deviation</div>
      {tks.map((t,i) => (
        <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"9px 0", borderBottom:i<3?"1px solid #E4DDD3":"none" }}>
          <div style={{ ...mn, fontSize:17, fontWeight:800, color:t.col, width:48, letterSpacing:".04em" }}>${t.sym}</div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
              <span style={{ ...mn, fontSize:9, color:"#9A9088" }}>avg score</span>
              <span style={{ ...mn, fontSize:13, fontWeight:800, color:t.sc>=60?"#B8750A":"#1A5AA8" }}>{t.sc}</span>
            </div>
            <div style={{ height:4, background:"#E4DDD3", borderRadius:2, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${t.pct}%`, background:t.col, borderRadius:2 }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function OverviewMock() {
  return (
    <div style={{ background:"#FAF9F6", borderRadius:12, padding:14, width:"100%", maxWidth:440, boxShadow:"0 24px 64px rgba(0,0,0,0.5)" }}>
      <div style={{ ...mn, fontSize:9, color:"#9A9088", letterSpacing:".08em", marginBottom:10 }}>OVERVIEW · T1 signal detected</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:8 }}>
        {[{l:"Signals",v:"18",c:"#B8750A"},{l:"T1 Hidden",v:"3",c:"#B8750A"},{l:"Sources",v:"14",c:"#0D6E3F"},{l:"Avg Score",v:"54",c:"#1A5AA8"}]
          .map((s,i) => (
            <div key={i} style={{ background:"#fff", border:"1px solid #E4DDD3", borderRadius:7, padding:"9px 11px" }}>
              <div style={{ ...mn, fontSize:8, color:"#9A9088", letterSpacing:".08em", marginBottom:3 }}>{s.l}</div>
              <div style={{ ...mn, fontSize:19, fontWeight:800, color:s.c, lineHeight:1 }}>{s.v}</div>
            </div>
          ))}
      </div>
      <div style={{ background:"#fff", borderTop:"1px solid #E4DDD3", borderRight:"1px solid #E4DDD3", borderBottom:"1px solid #E4DDD3", borderLeft:"3px solid #B8750A", borderRadius:7, padding:"9px 11px" }}>
        <div style={{ ...mn, fontSize:9, fontWeight:700, color:"#1460AF", marginBottom:4 }}>SEC EDGAR</div>
        <p style={{ fontSize:11, fontWeight:700, color:"#1C1810", lineHeight:1.4 }}>Form 4: CEO buys 250K shares of POET Technologies at $7.82</p>
      </div>
    </div>
  );
}

function DeepMock() {
  return (
    <div style={{ background:"#FAF9F6", borderRadius:12, padding:14, width:"100%", maxWidth:440, boxShadow:"0 24px 64px rgba(0,0,0,0.5)" }}>
      <div style={{ ...mn, fontSize:9, color:"#9A9088", letterSpacing:".08em", marginBottom:10 }}>DEEP DIVE · full signal analysis</div>
      <div style={{ background:"#fff", border:"1px solid #E4DDD3", borderRadius:8, padding:12, marginBottom:8 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:7 }}>
          <span style={{ ...mn, fontSize:9, color:"#1460AF", fontWeight:700 }}>SEC EDGAR · Form 4</span>
          <span style={{ ...mn, fontSize:24, fontWeight:800, color:"#B8750A", lineHeight:1 }}>87</span>
        </div>
        <p style={{ fontSize:11, fontWeight:700, color:"#1C1810", lineHeight:1.4, marginBottom:7 }}>
          Form 4: Director buys 250K shares at $7.82 — largest insider buy in 18 months
        </p>
        <div style={{ height:4, background:"#E4DDD3", borderRadius:2, overflow:"hidden", marginBottom:7 }}>
          <div style={{ height:"100%", width:"87%", background:"#B8750A", borderRadius:2 }} />
        </div>
        <p style={{ fontSize:10.5, color:"#524840", lineHeight:1.6, paddingLeft:9, borderLeft:"2px solid #B8750A" }}>
          No 10b5-1 plan disclosed — discretionary conviction purchase at open-market price.
        </p>
      </div>
      {[{l:"Signal Type",v:"Insider Buying"},{l:"Framework",v:"Immediate research required"},{l:"Risk",v:"Always verify primary sources"}].map((s,i) => (
        <div key={i} style={{ background:"#F5F2EB", border:"1px solid #E4DDD3", borderRadius:6, padding:"7px 10px", marginBottom:i<2?5:0 }}>
          <div style={{ ...mn, fontSize:8, color:"#B8750A", fontWeight:700, letterSpacing:".07em", marginBottom:2 }}>{s.l}</div>
          <div style={{ fontSize:11, color:"#1C1810", fontWeight:500 }}>{s.v}</div>
        </div>
      ))}
    </div>
  );
}

/* ─── Floating hero card ─────────────────────────────────────────── */
function FloatCard({ title, score, src, color, delay, top, left }: {
  title: string; score: number; src: string; color: string;
  delay: number; top: string; left: string;
}) {
  return (
    <div style={{ position:"absolute", top, left, width:210,
      background:"rgba(12,24,40,0.92)", backdropFilter:"blur(12px)",
      border:"1px solid rgba(16,185,129,0.22)", borderRadius:10, padding:"10px 13px",
      animation:`icFloat ${3+delay*0.4}s ease-in-out ${delay*0.25}s infinite alternate`,
      boxShadow:"0 8px 32px rgba(0,0,0,0.45)", zIndex:2 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
        <span style={{ ...mn, fontSize:9, color }}>{src}</span>
        <span style={{ ...mn, fontSize:13, fontWeight:800, color:GOLD }}>{score}</span>
      </div>
      <p style={{ fontSize:11, fontWeight:700, color:TX, lineHeight:1.45, marginBottom:6 }}>{title}</p>
      <div style={{ display:"flex", gap:5 }}>
        <span style={{ ...mn, fontSize:8, padding:"2px 6px", borderRadius:4, background:GD, color:G, border:`1px solid rgba(16,185,129,0.2)` }}>BULLISH</span>
        <span style={{ ...mn, fontSize:8, padding:"2px 6px", borderRadius:4, background:"rgba(245,158,11,0.12)", color:GOLD, border:"1px solid rgba(245,158,11,0.2)" }}>T1</span>
      </div>
    </div>
  );
}

/* ─── Feature row ────────────────────────────────────────────────── */
function FeatureRow({ tag, title, desc, mock, flip, d }: {
  tag: string; title: string; desc: string; mock: ReactNode; flip?: boolean; d?: number;
}) {
  return (
    <div className="icr" style={{ display:"grid", gridTemplateColumns:"1fr 1fr",
      gap:72, alignItems:"center", transitionDelay:`${d ?? 0}ms` }}>
      <div style={{ order: flip ? 2 : 1 }}>
        <div style={{ ...mn, fontSize:10, color:G, letterSpacing:".1em", fontWeight:700, marginBottom:14 }}>{tag}</div>
        <h3 style={{ fontSize:32, fontWeight:800, color:"#fff", lineHeight:1.22, marginBottom:16, letterSpacing:"-.025em", whiteSpace:"pre-line" }}>{title}</h3>
        <p style={{ fontSize:15.5, color:MT, lineHeight:1.78, fontWeight:400 }}>{desc}</p>
      </div>
      <div style={{ order: flip ? 1 : 2, display:"flex", justifyContent: flip ? "flex-start" : "flex-end" }}>
        {mock}
      </div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function LandingPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) router.replace("/dashboard");
  }, [user, isLoading, router]);

  useReveal();

  if (isLoading) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${BG}; }

        .icr { opacity:0; transform:translateY(36px); transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1); }
        .icr.icv { opacity:1; transform:translateY(0); }

        @keyframes icFloat { from { transform:translateY(0) rotate(-1deg); } to { transform:translateY(-14px) rotate(1deg); } }
        @keyframes icFadeUp { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
        @keyframes icPulse { 0%,100% { box-shadow:0 0 0 0 rgba(16,185,129,.5); } 50% { box-shadow:0 0 0 7px rgba(16,185,129,0); } }
        @keyframes icGrad { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }

        .ic-a0 { animation:icFadeUp .65s .10s both ease; }
        .ic-a1 { animation:icFadeUp .65s .25s both ease; }
        .ic-a2 { animation:icFadeUp .65s .40s both ease; }
        .ic-a3 { animation:icFadeUp .65s .55s both ease; }

        .ic-btn { display:inline-flex; align-items:center; gap:8px; padding:13px 28px; border-radius:10px;
          font-family:'Nunito',sans-serif; font-size:15px; font-weight:800; cursor:pointer; letter-spacing:.01em;
          text-decoration:none; border:none; transition:transform .15s, box-shadow .18s, background .15s, color .15s; }
        .ic-btn-g { background:#10B981; color:#fff; box-shadow:0 4px 20px rgba(16,185,129,.35); }
        .ic-btn-g:hover { background:#059669; transform:translateY(-2px); box-shadow:0 8px 30px rgba(16,185,129,.45); }
        .ic-btn-o { background:transparent; color:#6B8299; border:1px solid rgba(255,255,255,0.1); }
        .ic-btn-o:hover { color:#E2EAF4; border-color:rgba(255,255,255,0.24); transform:translateY(-2px); }

        .ic-nav-a { color:#6B8299; font-size:13.5px; font-weight:600; text-decoration:none;
          font-family:'Nunito',sans-serif; transition:color .15s; background:none; border:none; cursor:pointer; }
        .ic-nav-a:hover { color:#E2EAF4; }

        .ic-tier { background:rgba(12,24,40,0.7); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:26px;
          transition:border-color .2s, transform .18s; }
        .ic-tier:hover { border-color:rgba(16,185,129,0.35); transform:translateY(-4px); }

        .ic-src { background:rgba(12,24,40,0.7); border:1px solid rgba(255,255,255,0.07); border-radius:8px;
          padding:8px 12px; text-align:center; font-family:'JetBrains Mono',monospace; font-size:10.5px;
          font-weight:600; color:#6B8299; transition:border-color .18s, color .18s; cursor:default; }
        .ic-src:hover { border-color:rgba(16,185,129,0.28); color:#E2EAF4; }

        .ic-grid-bg { position:fixed; inset:0; pointer-events:none; z-index:0;
          background-image:linear-gradient(rgba(255,255,255,.015) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,.015) 1px, transparent 1px);
          background-size:52px 52px; }
      `}</style>

      <div style={{ background:BG, color:TX, fontFamily:"'Nunito','Segoe UI',system-ui,sans-serif", minHeight:"100vh", overflowX:"hidden" }}>
        <div className="ic-grid-bg" />

        {/* ── NAV ── */}
        <nav style={{ position:"sticky", top:0, zIndex:100, display:"flex", alignItems:"center",
          padding:"0 32px", height:60, background:"rgba(3,11,20,0.88)", backdropFilter:"blur(20px)",
          borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, flex:1 }}>
            <div style={{ width:30, height:30, borderRadius:7, background:G, display:"flex",
              alignItems:"center", justifyContent:"center" }}>
              <span style={{ ...mn, fontSize:10, fontWeight:800, color:"#fff" }}>IC</span>
            </div>
            <span style={{ fontWeight:800, fontSize:15, color:"#fff", letterSpacing:".02em" }}>Investment Compass</span>
          </div>
          <div style={{ display:"flex", gap:28, position:"absolute", left:"50%", transform:"translateX(-50%)" }}>
            {["Features","Signal Tiers","Sources"].map((l) => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g,"-")}`} className="ic-nav-a">{l}</a>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:14, flex:1, justifyContent:"flex-end" }}>
            <a href="/login" className="ic-nav-a">Sign In</a>
            <a href="/login" className="ic-btn ic-btn-g" style={{ padding:"8px 18px", fontSize:13 }}>Get Started →</a>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section style={{ position:"relative", minHeight:"92vh", display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center", padding:"80px 32px 100px", overflow:"hidden" }}>
          {/* Radial glow */}
          <div style={{ position:"absolute", top:"18%", left:"50%", transform:"translateX(-50%)",
            width:720, height:720, borderRadius:"50%",
            background:"radial-gradient(ellipse, rgba(16,185,129,0.07) 0%, transparent 68%)",
            pointerEvents:"none", zIndex:1 }} />

          <div style={{ position:"relative", zIndex:3, textAlign:"center", maxWidth:820 }}>
            {/* Live badge */}
            <div className="ic-a0" style={{ display:"inline-flex", alignItems:"center", gap:8,
              background:GD, border:"1px solid rgba(16,185,129,0.25)",
              borderRadius:100, padding:"6px 16px", marginBottom:26 }}>
              <span style={{ width:7, height:7, borderRadius:"50%", background:G, flexShrink:0,
                animation:"icPulse 2.2s ease infinite" }} />
              <span style={{ ...mn, fontSize:11, color:G, fontWeight:600, letterSpacing:".07em" }}>
                LIVE · 17 sources monitored in real-time
              </span>
            </div>

            {/* Headline */}
            <h1 className="ic-a1" style={{ fontSize:64, fontWeight:800, lineHeight:1.08,
              letterSpacing:"-.035em", marginBottom:20,
              background:"linear-gradient(135deg, #E2EAF4 30%, #10B981 100%)",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              backgroundSize:"200% 200%", animation:"icGrad 5s ease infinite" }}>
              Track Hidden<br />Investment Signals.
            </h1>

            <p className="ic-a2" style={{ fontSize:18, color:MT, lineHeight:1.72,
              maxWidth:560, margin:"0 auto 36px", fontWeight:400 }}>
              SEC insider filings, Form 4 transactions, activist stakes, and social velocity —
              all scored, ranked, and surfaced before the market reacts.
            </p>

            <div className="ic-a3" style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
              <a href="/login" className="ic-btn ic-btn-g">Start Tracking Free →</a>
              <a href="#features" className="ic-btn ic-btn-o">See How It Works</a>
            </div>
          </div>

          {/* Floating cards */}
          <div style={{ position:"relative", width:"100%", maxWidth:900, height:300, marginTop:60, zIndex:2 }}>
            <FloatCard delay={0} top="0"    left="0%"  src="SEC EDGAR" color="#3B82F6" score={87}
              title="Form 4: CEO buys 250K shares — $1.9M at open-market price" />
            <FloatCard delay={1} top="50px" left="52%" src="Reuters"   color="#FF7903" score={52}
              title="Arm Holdings AI royalties beat estimates by 34% in Q3" />
            <FloatCard delay={2} top="180px" left="22%" src="r/wsb"    color="#FF4500" score={74}
              title="$IONQ 15K calls at $10 strike — zero open interest yesterday" />
          </div>
        </section>

        {/* ── STATS BAR ── */}
        <div className="icr" style={{ background:BG2, borderTop:`1px solid ${BD}`,
          borderBottom:`1px solid ${BD}`, padding:"24px 32px",
          display:"flex", justifyContent:"center" }}>
          {[
            { n:"17",  l:"live sources" },
            { n:"80+", l:"signal patterns" },
            { n:"3",   l:"signal tiers" },
            { n:"<5s", l:"update latency" },
          ].map((s,i) => (
            <div key={i} style={{ textAlign:"center", padding:"0 52px",
              borderRight: i<3 ? `1px solid ${BD}` : "none" }}>
              <div style={{ fontSize:30, fontWeight:800, color:G, lineHeight:1, marginBottom:4 }}>{s.n}</div>
              <div style={{ ...mn, fontSize:10, color:MT, letterSpacing:".05em" }}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* ── FEATURES ── */}
        <section id="features" style={{ padding:"110px 64px", maxWidth:1200, margin:"0 auto" }}>
          <div style={{ display:"flex", flexDirection:"column", gap:110 }}>
            <FeatureRow tag="⚡ INTEL FEED" title={"Never miss a\nhidden signal."} mock={<FeedMock />}
              desc="Every article from all 17 sources is scored against 80+ signal patterns in real-time. SEC insider filings, unusual options activity, M&A language, FDA milestones — ranked by tier so the most actionable intelligence always surfaces first." />
            <FeatureRow flip tag="📡 RADAR" title={"Spot momentum\nbefore it breaks."} mock={<RadarMock />}
              desc="Our sigma deviation tracker surfaces tickers with unusual mention volume hours before they appear on mainstream platforms. Ranked by mention velocity × signal score so you see the outliers instantly." d={80} />
            <FeatureRow tag="🗺️ OVERVIEW" title={"The complete\nintelligence picture."} mock={<OverviewMock />}
              desc="Your command centre. Tier 1 hidden signals, trending themes, live source health, and a real-time SEC EDGAR feed — consolidated into a single dashboard that auto-refreshes on your chosen interval." />
            <FeatureRow flip tag="🔍 DEEP DIVE" title={"When a signal fires,\ngo deeper."} mock={<DeepMock />}
              desc="Every article receives full narrative analysis — signal score breakdown, signal type classification, action framework, risk notes, and a direct link to the original source. Understand exactly why a signal matters." d={80} />
          </div>
        </section>

        {/* ── SIGNAL TIERS ── */}
        <section id="signal-tiers" style={{ background:BG2, padding:"90px 64px",
          borderTop:`1px solid ${BD}`, borderBottom:`1px solid ${BD}` }}>
          <div style={{ maxWidth:1100, margin:"0 auto" }}>
            <div className="icr" style={{ textAlign:"center", marginBottom:52 }}>
              <div style={{ ...mn, fontSize:10, color:G, letterSpacing:".1em", marginBottom:14 }}>SIGNAL ARCHITECTURE</div>
              <h2 style={{ fontSize:40, fontWeight:800, color:"#fff", letterSpacing:"-.025em" }}>Three tiers of intelligence</h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:18 }}>
              {[
                { tier:"T1", label:"Hidden Signals",  col:GOLD, bc:"rgba(245,158,11,0.2)",  icon:"⚡",
                  desc:"The signals most investors never see. SEC insider transactions, activist filings, M&A exploratory language, unusual options flow, and dark pool activity.",
                  ex:["Insider buying (Form 4)","SEC 8-K material events","Activist 13D filings","Unusual options activity","Short squeeze setups"] },
                { tier:"T2", label:"High-Value Public", col:BLUE, bc:"rgba(59,130,246,0.2)", icon:"📈",
                  desc:"Well-known but still highly actionable. Earnings beats, raised guidance, analyst initiations, major partnerships, and product launches with significant price impact.",
                  ex:["Earnings beats","Analyst upgrades","Strategic partnerships","FDA approvals","Contract wins"] },
                { tier:"T3", label:"Contextual Intel",  col:MT,   bc:"rgba(107,130,153,0.15)", icon:"🗂️",
                  desc:"Broader market intelligence and thematic coverage useful for sector tracking, narrative context, and confirming or contradicting higher-tier signals.",
                  ex:["Sector themes","Market commentary","Macro context","Thematic coverage","Trend analysis"] },
              ].map((t,i) => (
                <div key={i} className={`ic-tier icr`} style={{ transitionDelay:`${i*70}ms` }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                    <div style={{ width:36, height:36, borderRadius:8, display:"flex", alignItems:"center",
                      justifyContent:"center", fontSize:17,
                      background:"rgba(255,255,255,.05)", border:`1px solid ${t.bc}` }}>{t.icon}</div>
                    <div>
                      <div style={{ ...mn, fontSize:10, color:t.col, fontWeight:700, letterSpacing:".07em" }}>{t.tier}</div>
                      <div style={{ fontSize:14.5, fontWeight:800, color:"#fff" }}>{t.label}</div>
                    </div>
                  </div>
                  <p style={{ fontSize:13, color:MT, lineHeight:1.72, marginBottom:16 }}>{t.desc}</p>
                  {t.ex.map((ex) => (
                    <div key={ex} style={{ display:"flex", alignItems:"center", gap:7, marginBottom:5 }}>
                      <div style={{ width:4, height:4, borderRadius:"50%", background:t.col, flexShrink:0 }} />
                      <span style={{ ...mn, fontSize:11, color:"#8FA6BC" }}>{ex}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SOURCES ── */}
        <section id="sources" style={{ padding:"90px 64px", maxWidth:1100, margin:"0 auto" }}>
          <div className="icr" style={{ textAlign:"center", marginBottom:48 }}>
            <div style={{ ...mn, fontSize:10, color:G, letterSpacing:".1em", marginBottom:14 }}>SOURCES</div>
            <h2 style={{ fontSize:36, fontWeight:800, color:"#fff", letterSpacing:"-.025em" }}>17 sources monitored in parallel</h2>
          </div>
          <div className="icr" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(135px,1fr))", gap:8 }}>
            {[
              {n:"SEC 8-K",c:"#3B82F6"},{n:"SEC Form 4",c:"#3B82F6"},{n:"SEC 13D",c:"#3B82F6"},
              {n:"Reuters",c:"#FF7903"},{n:"CNBC",c:"#003087"},{n:"MarketWatch",c:"#CF2027"},
              {n:"NYT Business",c:"#000"},{n:"Yahoo Finance",c:"#6001D2"},{n:"Bloomberg",c:"#1460AF"},
              {n:"Benzinga",c:"#00B4D8"},{n:"Seeking Alpha",c:"#F6921E"},{n:"Motley Fool",c:"#C8102E"},
              {n:"Investing.com",c:"#E74C3C"},{n:"r/investing",c:"#FF4500"},{n:"r/wsb",c:"#FF4500"},
              {n:"r/stocks",c:"#FF4500"},{n:"Ars Technica",c:"#F46920"},
            ].map((s) => (
              <div key={s.n} className="ic-src">
                <div style={{ width:6, height:6, borderRadius:"50%", background:s.c, margin:"0 auto 5px" }} />
                {s.n}
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{ padding:"90px 64px", textAlign:"center", position:"relative" }}>
          <div style={{ position:"absolute", inset:0, pointerEvents:"none",
            background:"radial-gradient(ellipse at center, rgba(16,185,129,0.06) 0%, transparent 68%)" }} />
          <div className="icr" style={{ position:"relative", zIndex:1 }}>
            <div style={{ ...mn, fontSize:10, color:G, letterSpacing:".1em", marginBottom:16 }}>GET STARTED</div>
            <h2 style={{ fontSize:46, fontWeight:800, color:"#fff", letterSpacing:"-.03em", marginBottom:16, lineHeight:1.1 }}>
              Start tracking signals<br />before the market moves.
            </h2>
            <p style={{ fontSize:16, color:MT, marginBottom:36, lineHeight:1.72 }}>
              Use any email and a 6+ character password to create your free account.<br />
              No credit card. Full access immediately.
            </p>
            <a href="/login" className="ic-btn ic-btn-g" style={{ fontSize:16, padding:"14px 36px" }}>
              Create Free Account →
            </a>
            <div style={{ marginTop:18, ...mn, fontSize:11, color:DM }}>
              Demo: any email address · any password with 6+ characters
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ borderTop:`1px solid ${BD}`, padding:"24px 64px",
          display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:22, height:22, borderRadius:5, background:G, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ ...mn, fontSize:8, fontWeight:800, color:"#fff" }}>IC</span>
            </div>
            <span style={{ fontSize:13, color:DM, fontWeight:600 }}>Investment Compass v2.0</span>
          </div>
          <span style={{ ...mn, fontSize:11, color:DM }}>For research only. Not financial advice.</span>
        </footer>
      </div>
    </>
  );
}
