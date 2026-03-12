# Last Man Standing — Setup Guide

## Overview

A Premier League Last Man Standing app. Players pick one team to win each gameweek. Win = survive. Draw/loss = eliminated. Last player standing wins.

## Tech Stack

- **Frontend/Backend**: Next.js 14 (App Router)
- **Database + Auth**: Supabase (PostgreSQL + Google OAuth)
- **Football Data**: API-Football (free tier, 100 req/day)
- **Emails**: Resend
- **Styling**: Tailwind CSS

---

## Step 1: Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and paste the contents of `supabase/migrations/001_initial.sql`
3. Run the migration
4. Go to **Authentication → Providers** and enable **Google**
   - Create a Google OAuth app at [console.cloud.google.com](https://console.cloud.google.com)
   - Add your Supabase callback URL: `https://your-project.supabase.co/auth/v1/callback`
   - Copy the Client ID and Secret into Supabase
5. In Supabase **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (or your production URL)
   - Redirect URLs: add `http://localhost:3000/auth/callback`

---

## Step 2: API-Football Setup

1. Sign up at [rapidapi.com](https://rapidapi.com/api-sports/api/api-football) (free tier = 100 req/day)
2. Copy your API key

---

## Step 3: Resend Setup

1. Sign up at [resend.com](https://resend.com)
2. Create an API key
3. Add and verify your sending domain (or use the test domain initially)

---

## Step 4: Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

API_FOOTBALL_KEY=your_rapidapi_key

RESEND_API_KEY=re_xxxxx
RESEND_FROM_EMAIL=noreply@yourdomain.com

NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=some_random_secret_string
```

---

## Step 5: Run Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

---

## Step 6: Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add all environment variables in the Vercel dashboard.

### Cron Job (auto-update fixtures + send reminders)

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron",
      "schedule": "0 * * * *"
    }
  ]
}
```

Set the `Authorization: Bearer <CRON_SECRET>` header (Vercel cron jobs don't support custom headers, so consider using a separate cron service like [cron-job.org](https://cron-job.org) for full control).

---

## Admin Workflow (per gameweek)

1. **At start of gameweek**: Go to your league → Admin → "Fetch Fixtures" to pull the latest GW fixtures
2. **During the week**: Players make their picks via the app
3. **After all matches finish**: Go to Admin → "Process GW Results" to eliminate players and advance the round
4. **Repeat** until one player remains

---

## Features

- ✅ Google OAuth login
- ✅ Create leagues with invite codes
- ✅ Mobile-first responsive design
- ✅ Official Premier League club logos
- ✅ Pick one team per gameweek (each team once per season)
- ✅ Automatic pick locking when first match kicks off
- ✅ Standings with live pick status per player
- ✅ Admin panel: manage players, process results, set prize pot
- ✅ Email notifications: pick reminders + results
- ✅ Rollover mode: when all out, pot doubles and everyone re-enters
- ✅ Split pot / replay / admin decides options
- ✅ Multiple leagues per user
- ✅ Used team tracking (shown on standings)
