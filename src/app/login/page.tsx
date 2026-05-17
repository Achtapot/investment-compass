"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const mn: React.CSSProperties = { fontFamily: "'JetBrains Mono','Courier New',monospace" };
const G  = "#10B981";
const MT = "#6B8299";
const BD = "rgba(255,255,255,0.08)";

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Already logged in
  useEffect(() => {
    if (!isLoading && user) router.replace("/dashboard");
  }, [user, isLoading, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.ok) {
      router.push("/dashboard");
    } else {
      setError(result.error ?? "Login failed.");
    }
  }

  function fillDemo() {
    setEmail("demo@investmentcompass.io");
    setPassword("demo123");
    setError("");
  }

  if (isLoading) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #030B14; }

        @keyframes loginUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes loginPulse { 0%,100% { box-shadow:0 0 0 0 rgba(16,185,129,.5); } 50% { box-shadow:0 0 0 6px rgba(16,185,129,0); } }
        @keyframes loginSpin  { to { transform: rotate(360deg); } }
        @keyframes loginGrad  { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }

        .lc { animation: loginUp .55s both cubic-bezier(.22,1,.36,1); }
        .lc1 { animation-delay:.05s; } .lc2 { animation-delay:.12s; } .lc3 { animation-delay:.2s; }
        .lc4 { animation-delay:.28s; } .lc5 { animation-delay:.36s; }

        .lfield {
          width:100%; padding:12px 16px; border-radius:10px;
          background:rgba(12,24,40,0.8); color:#E2EAF4;
          border:1px solid rgba(255,255,255,0.1);
          font-family:'Nunito',sans-serif; font-size:14px; font-weight:500;
          outline:none; transition:border-color .18s, box-shadow .18s;
        }
        .lfield:focus { border-color:rgba(16,185,129,0.6); box-shadow:0 0 0 3px rgba(16,185,129,0.12); }
        .lfield::placeholder { color:#374557; }

        .lbtn-main {
          width:100%; padding:13px; border-radius:10px; border:none; cursor:pointer;
          background:#10B981; color:#fff; font-family:'Nunito',sans-serif;
          font-size:15px; font-weight:800; letter-spacing:.01em;
          transition:background .18s, transform .15s, box-shadow .18s;
          box-shadow:0 4px 20px rgba(16,185,129,.3);
          display:flex; align-items:center; justify-content:center; gap:8px;
        }
        .lbtn-main:hover:not(:disabled) { background:#059669; transform:translateY(-1px); box-shadow:0 7px 26px rgba(16,185,129,.4); }
        .lbtn-main:disabled { opacity:.6; cursor:not-allowed; }

        .lbtn-demo {
          width:100%; padding:11px; border-radius:10px; cursor:pointer;
          background:transparent; color:#6B8299; border:1px solid rgba(255,255,255,0.1);
          font-family:'Nunito',sans-serif; font-size:13.5px; font-weight:700;
          transition:color .15s, border-color .15s, background .15s;
          display:flex; align-items:center; justify-content:center; gap:6px;
        }
        .lbtn-demo:hover { color:#E2EAF4; border-color:rgba(255,255,255,0.22); background:rgba(255,255,255,0.03); }

        .ltoggle {
          position:absolute; right:14px; top:50%; transform:translateY(-50%);
          background:none; border:none; color:#374557; cursor:pointer; padding:4px;
          font-family:'JetBrains Mono',monospace; font-size:11px; letter-spacing:.05em;
          transition:color .15s;
        }
        .ltoggle:hover { color:#6B8299; }

        .lback { color:#6B8299; font-size:13px; font-weight:600; text-decoration:none;
          font-family:'Nunito',sans-serif; transition:color .15s;
          display:inline-flex; align-items:center; gap:5px; }
        .lback:hover { color:#E2EAF4; }
      `}</style>

      <div style={{ background:"#030B14", minHeight:"100vh", display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center", padding:"24px",
        fontFamily:"'Nunito','Segoe UI',system-ui,sans-serif",
        backgroundImage:`radial-gradient(ellipse at 50% 20%, rgba(16,185,129,0.06) 0%, transparent 65%),
                          linear-gradient(rgba(255,255,255,.015) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,.015) 1px, transparent 1px)`,
        backgroundSize:"100% 100%, 52px 52px, 52px 52px" }}>

        {/* Back link */}
        <div style={{ marginBottom:32 }}>
          <a href="/" className="lback">← Back to home</a>
        </div>

        {/* Card */}
        <div style={{ width:"100%", maxWidth:420, background:"rgba(9,18,34,0.95)",
          border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:"36px 32px",
          boxShadow:"0 24px 80px rgba(0,0,0,0.6)" }}>

          {/* Logo */}
          <div className="lc lc1" style={{ display:"flex", alignItems:"center", gap:10, justifyContent:"center", marginBottom:28 }}>
            <div style={{ width:36, height:36, borderRadius:9, background:G,
              display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ ...mn, fontSize:12, fontWeight:800, color:"#fff" }}>IC</span>
            </div>
            <span style={{ fontWeight:800, fontSize:16, color:"#E2EAF4", letterSpacing:".02em" }}>Investment Compass</span>
          </div>

          {/* Heading */}
          <h1 className="lc lc2" style={{ fontSize:26, fontWeight:800, color:"#fff",
            textAlign:"center", marginBottom:6, letterSpacing:"-.02em" }}>
            Welcome back
          </h1>
          <p className="lc lc2" style={{ fontSize:13.5, color:MT, textAlign:"center", marginBottom:28 }}>
            Sign in to access your intelligence dashboard
          </p>

          {/* Demo banner */}
          <div className="lc lc3" style={{ background:"rgba(16,185,129,0.08)",
            border:"1px solid rgba(16,185,129,0.2)", borderRadius:9, padding:"10px 14px",
            marginBottom:22, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ ...mn, fontSize:11, color:G }}>
              Demo: any email · any 6+ char password
            </span>
            <button className="lbtn-demo" onClick={fillDemo}
              style={{ width:"auto", padding:"4px 10px", fontSize:11, borderRadius:6 }}>
              Fill →
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div className="lc lc3" style={{ marginBottom:14 }}>
              <label style={{ display:"block", ...mn, fontSize:10, color:MT,
                letterSpacing:".08em", marginBottom:7 }}>EMAIL ADDRESS</label>
              <input
                type="email" value={email} placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
                className="lfield" required autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="lc lc4" style={{ marginBottom:22 }}>
              <label style={{ display:"block", ...mn, fontSize:10, color:MT,
                letterSpacing:".08em", marginBottom:7 }}>PASSWORD</label>
              <div style={{ position:"relative" }}>
                <input
                  type={showPass ? "text" : "password"} value={password}
                  placeholder="6+ characters"
                  onChange={(e) => setPassword(e.target.value)}
                  className="lfield" required minLength={6} autoComplete="current-password"
                  style={{ paddingRight:60 }}
                />
                <button type="button" className="ltoggle"
                  onClick={() => setShowPass((v) => !v)}>
                  {showPass ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{ background:"rgba(184,32,48,0.1)", border:"1px solid rgba(184,32,48,0.25)",
                borderRadius:8, padding:"9px 14px", marginBottom:16,
                ...mn, fontSize:12, color:"#F87171", lineHeight:1.5 }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} className="lbtn-main lc lc5">
              {loading ? (
                <>
                  <span style={{ width:16, height:16, borderRadius:"50%",
                    border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff",
                    animation:"loginSpin .7s linear infinite", display:"inline-block" }} />
                  Signing in…
                </>
              ) : "Sign In →"}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display:"flex", alignItems:"center", gap:12, margin:"20px 0" }}>
            <div style={{ flex:1, height:1, background:BD }} />
            <span style={{ ...mn, fontSize:10, color:"#374557" }}>OR</span>
            <div style={{ flex:1, height:1, background:BD }} />
          </div>

          {/* Demo CTA */}
          <button onClick={fillDemo} className="lbtn-demo">
            <span>⚡</span> Use demo credentials
          </button>

          {/* Footer note */}
          <p style={{ ...mn, fontSize:10, color:"#374557", textAlign:"center",
            marginTop:22, lineHeight:1.7 }}>
            For research purposes only.<br />Not financial advice.
          </p>
        </div>
      </div>
    </>
  );
}
