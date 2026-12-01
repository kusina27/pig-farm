# 🐷 Sunga Pig Farm Management System (Kenya)

Simple, cloud-based pig farm system: 21 pigs, 14 pens, 32 kg/day feed, live dashboard, livestock, feeding, housing, records, reports, users.

Built with Next.js (App Router) + TypeScript + PostgreSQL (Drizzle ORM).

## 1) Run on your computer (Windows / Mac / Linux)

### You need
- Node.js 20+ (https://nodejs.org) — check with `node -v`
- A Postgres database — pick ONE:
  - **Option A (easiest):** free Supabase project (https://supabase.com) → get the `DATABASE_URL`
  - **Option B (local):** install PostgreSQL 15+ and create a database `app_db`

### Steps
```bash
# 1. Get the code (download ZIP or git clone), then open the folder
cd pig-farm-management

# 2. Install dependencies
npm install

# 3. Configure database
cp .env.example .env
# edit .env and set DATABASE_URL, e.g.:
# DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
# or Supabase:
# DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres

# 4. Create tables in the database
npx drizzle-kit push

# 5. Start the app (development)
npm run dev
# open http://localhost:3000

# 6. Production run (optional)
npm run build
npm run start
# open http://localhost:3000
```

On first visit the app auto-seeds:
- 21 pigs (14 piglets, 6 sows, 1 boar — Duroc / Landrace)
- 14 pens (Block A A1–A6, Block B B1–B4, Maternity M1–M4)
- Feed targets 26 kg matured + 6 kg piglets
- Demo feed history + farm records + 3 users

### Logins
| Role | Username | Password |
|------|----------|----------|
| Administrator | `admin` | `admin123` |
| Farm manager | `manager` | `manager123` |
| Farm worker | `worker` | `worker123` |

> Change these passwords after first login (Users page, as admin).

### Useful commands
```bash
npm run build   # production build
npm exec tsc -- --noEmit   # type check
npx drizzle-kit push       # apply src/db/schema.ts to database
```

## 2) Access it remotely (public HTTPS link)

This sandbox preview link only works while this session is running — for a permanent link, deploy once to Vercel:

### Deploy to Vercel + Supabase (recommended, free)
1. Create a free Supabase project → Project Settings → Database → copy **Connection string** (`DATABASE_URL`).
2. Push this code to GitHub.
3. Go to https://vercel.com → New Project → import your GitHub repo.
4. In Vercel → Environment Variables, add:
   - `DATABASE_URL` = your Supabase connection string
5. Deploy. You get a permanent link like:
   - `https://your-pig-farm.vercel.app`
6. Open `https://your-pig-farm.vercel.app/api/seed` once (or just open the homepage — it seeds automatically), then log in with `admin / admin123`.

Everyone (phone, tablet, computer, any location) uses that same Vercel URL and shares the same Supabase database live. No same-WiFi needed.

### Quick temporary sharing (testing only)
```bash
npx vercel --yes   # or use ngrok / cloudflared to expose localhost:3000
```

## 3) Notes
- All dashboard numbers come from real DB records — no hardcoded figures.
- Tables: `users, pigs, pens, feed_settings, feed_records, farm_records, sessions` (see `src/db/schema.ts`).
- Auth is cookie-session based with role checks (`admin > manager > worker`).
- Health check: `/api/health` should return `{"ok":true}`.
