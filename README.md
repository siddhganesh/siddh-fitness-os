# SIDDH FITNESS OS

**BUILD. TRACK. EVOLVE.**

A private, single-user, full-stack personal bodybuilding, progressive overload, nutrition, lifestyle, recovery, and 2028 natural bodybuilding competition preparation web application built for **Siddh**.

## Highlights

- **25 Functional Pages** — Dashboard, Today's Workout, Weekly Workout Plan, Exercise Library, Live Workout Tracker, Workout History, Progressive Overload, Muscle Analytics, Nutrition, Food Library, Meal Planner, Water Tracker, Sleep Tracker, Recovery Center, Body Measurements, Transformation Gallery, Personal Records, Fitness Diary, Daily Routine, Calendar, AI Coach, Competition 2028, Reports, Settings, and Private Profile.
- **Flagship Live Workout Tracker (`/workout`)** — Timestamp-persisted workout & rest timers (exact across refreshes and backgrounding), independent vs. assisted vs. failed reps, unilateral left/right tracking, bodyweight/added/assistance weight tracking, all 9 set types, RIR/RPE/form/pain/spotter notes, quick weight/rep buttons, IndexedDB auto-save & offline draft resume, and explicit volume transparency (assisted-rep nominal load-volume is separated and **never** counted as independent PRs).
- **Exercise Encyclopedia (`/exercises`)** — 100+ accurate exercises across all 21 muscle regions with interactive anterior/posterior SVG anatomy map, English + Hindi/Hinglish form cues, safety notes, personal machine notes, and optional photo-based gym machine identification.
- **Intelligent Daily Routine Generator (`/routine`)** — Built around Siddh's real schedule (8:40 AM–2:00 PM Data Analysis classes & 7:20–9:10 PM gym). Collects all 14 lifestyle inputs and produces a **suggested** schedule that **never overwrites** the actual routine without explicit approval.
- **Zero Fabricated Metrics** — Dashboard, analytics, PRs, and reports reflect only real logged user data with clean empty states.
- **PWA + Offline Ready** — Web app manifest, service worker, mobile bottom nav, collapsible desktop sidebar, dark athletic theme (`#08090B` / `#101216` / `#171A20` / `#B6FF00` / `#00D4FF`), and optional light theme.

## Quick Start (Local Mode — Works Immediately)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase keys configured, every feature works immediately using private local **IndexedDB** persistence.

## Supabase Setup (Cloud Database + Private Storage)

1. Create a new Supabase project.
2. Open the **SQL Editor** and run `supabase/migrations/0001_initial_schema.sql`.
   - Creates all normalized PostgreSQL tables with strict Row Level Security (`auth.uid() = user_id`).
   - Creates the private `transformation-photos` Storage bucket scoped per user folder.
3. Copy `.env.example` to `.env.local` and fill in your credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — never prefix with `NEXT_PUBLIC_`)
   - Optional: `GEMINI_API_KEY` or `OPENAI_API_KEY` for live AI Coach & gym machine vision recognition.
4. Restart the dev server (`npm run dev`). Check `/settings` to confirm connection status.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build + TypeScript verification
- `npm run start` — Serve production build
- `npm run lint` — ESLint check

## Deployment (Vercel)

1. Push this repository to GitHub (private repo recommended).
2. Import into Vercel.
3. Add the environment variables from `.env.example` in Vercel Project Settings (do **not** expose `SUPABASE_SERVICE_ROLE_KEY` or AI keys as public vars).
4. Deploy!
