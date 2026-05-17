# Investment Compass v2 — Narrative Intelligence Engine

Real-time investment signal detection from **17 live RSS/Atom sources** including SEC EDGAR
(Form 4 insider trades, 8-K material events, 13D activist filings), major financial news,
Reddit social sentiment, and sector-specific analysis — backed by Supabase for persistence.

---

## Quick Start

```bash
cp .env.example .env.local     # fill in your Supabase keys
npm install
npm run dev                    # → http://localhost:3000
```

Demo login: any email + any password with 6+ characters.

---

## Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| Framework    | Next.js 15.5 (App Router, `output: standalone`) |
| Language     | TypeScript 6 (strict mode)                      |
| Runtime      | React 19.2                                      |
| Data fetch   | SWR 2.4                                         |
| Charts       | Recharts 3.8                                    |
| Database     | Supabase (PostgreSQL + RLS)                     |
| Auth (future)| Supabase Auth                                   |
| Linting      | ESLint 9 + eslint-config-next 15                |
| Container    | Docker multi-stage (Node 22 LTS alpine)         |
| Proxy        | Nginx 1.27                                      |
| CI/CD        | GitHub Actions → Vercel                         |

---

## Supabase Setup

### 1 — Run the migration

Open **Supabase Dashboard → SQL Editor**, paste the contents of
`supabase/migrations/001_initial_schema.sql`, and run it.

### 2 — Get your keys

In Supabase Dashboard → **Settings → API**:

| Key                      | Where to find it                  |
|--------------------------|-----------------------------------|
| Project URL              | Settings → API → Project URL      |
| Anon / Publishable key   | Settings → API → anon key         |
| Service Role key ⚠️      | Settings → API → service_role key |

### 3 — Set environment variables

Copy `.env.example` → `.env.local` and fill in the three Supabase values.

---

## GitHub Secrets Required

Set these in **GitHub → Settings → Secrets and variables → Actions → Secrets**:

| Secret                        | Value                                                      |
|-------------------------------|------------------------------------------------------------|
| `VERCEL_TOKEN`                | Vercel → Account Settings → Tokens → Create               |
| `VERCEL_ORG_ID`               | Vercel → Account Settings → General → Your Team ID        |
| `VERCEL_PROJECT_ID`           | Vercel → Project Settings → General → Project ID          |
| `NEXT_PUBLIC_SUPABASE_URL`    | `https://cwfgciplsssixxiyleyo.supabase.co`                 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon key from Supabase                              |
| `SUPABASE_SERVICE_ROLE_KEY`   | Your service_role key from Supabase (**keep secret**)      |
| `NEXT_PUBLIC_APP_URL`         | Your production URL, e.g. `https://yourapp.vercel.app`     |

---

## CI/CD Pipeline

```
Push to any branch  →  CI workflow  (lint + typecheck + build)
Push to main        →  Deploy workflow  →  Vercel Production
```

Both workflows are in `.github/workflows/`.

---

## Docker

```bash
docker compose up --build      # → http://localhost:80
```

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── feed/route.ts      ← Parallel RSS fetch + Supabase persist
│   │   └── signals/route.ts   ← Signal history for T1 chart
│   ├── dashboard/page.tsx
│   ├── login/page.tsx
│   ├── page.tsx               ← Animated landing page
│   ├── globals.css            ← 14 light themes
│   └── layout.tsx
├── components/
│   ├── charts/T1SignalChart.tsx   ← T1 momentum line chart
│   ├── layout/  TopBar · TabBar · ThemeSelector
│   ├── ui/      Badge · Chip · RefreshControl
│   └── views/   OverviewView · RadarView · FeedView · DeepDiveView
├── contexts/    AuthContext · ThemeContext
├── hooks/       useFeed · useClock
├── lib/
│   ├── db.ts              ← All Supabase queries
│   ├── supabase.ts        ← Browser client
│   ├── supabase-server.ts ← Service-role server client
│   ├── rss.ts             ← RSS/Atom parser + HTML stripper
│   ├── signals.ts         ← Signal scoring engine (80+ patterns)
│   ├── sources.ts         ← 17 source definitions
│   ├── themes.ts          ← 14 theme definitions
│   └── utils.ts
├── types/index.ts
supabase/
└── migrations/001_initial_schema.sql
.github/
├── workflows/ci.yml       ← lint + typecheck + build
└── workflows/deploy.yml   ← production deploy to Vercel
```

---

## Disclaimer

For research and educational purposes only. Not financial advice.
Always conduct independent due diligence before making investment decisions.
