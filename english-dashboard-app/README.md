# English Learning Dashboard (React)

A multi-user family dashboard built on **Supabase Auth**:

- **Login screen**: pick your name (Ricardo, Leilany, Héctor, Mom, Teacher) and enter your password.
- **Students** (Ricardo/Leilany/Héctor) see only their own progress: hours completed toward a 600h goal, current level, rewards (⭐ stars, 💎 gems, 💜 purple gems), grades per lesson (Reading/Speaking/Writing/Listening/Attitude + homework), assigned tasks, and shared readings/exercises.
- **Mom** sees all three children side by side plus a family summary (combined hours, average grade, who's doing best).
- **Teacher** grades a selected student (5 sliders + homework + comment + lesson hours), assigns/manages tasks, sets each student's level, and manages the shared **Lecturas**/**Ejercicios** content (ejercicios can be edited after creation, not just created).
- Stars/gems/purple gems are calculated **automatically in Postgres** whenever a grade or task changes — see `supabase/schema_v2.sql`.

Data is persisted in a **Supabase** (Postgres) database, so everyone sees the same data from any device.

## Architecture

- **Frontend**: static React app (Vite build), hosted for free on **Vercel** (or Netlify/Cloudflare Pages — any static host works).
- **Database + API**: **Supabase** free tier (Postgres). The frontend talks to Supabase directly using its public "anon" key.
- **Auth**: real **Supabase Auth** (email + password), one account per person. The login screen only shows names — each name maps internally to a fixed placeholder email (see step 2 below). Access control is enforced **server-side** via Row Level Security policies keyed on the logged-in user's role (`supabase/schema_v2.sql`), not just hidden in the UI.

Both Supabase and Vercel free tiers comfortably support a handful of users with light traffic — no cost expected for this use case.

## 1. Create the Supabase project and auth accounts (one-time)

1. Go to [supabase.com](https://supabase.com), sign up (free), and create a new project (or reuse an existing one — this is additive to any prior setup).
2. Open **Authentication -> Users** and click **Add user** to create 5 accounts, one per person, with these exact emails and any passwords you choose:
   - `ricardo@family.local`
   - `leilany@family.local`
   - `hector@family.local`
   - `mom@family.local`
   - `teacher@family.local`
3. Open **SQL Editor**, paste the contents of [`supabase/schema_v2.sql`](supabase/schema_v2.sql), and run it. This creates the `profiles`/`grades`/`tasks`/`stars`/`rewards` tables, the RLS policies, the automatic rewards-calculation trigger, and — in the last block of the file — links each auth account you just created to its `profiles` row (student/mom/teacher). If you add the accounts after running the file once, just re-run the last block (it's safe to re-run).
4. Go to **Project Settings -> API** and copy:
   - **Project URL**
   - **anon public** key

The old `supabase/schema.sql` (single shared admin password, 2 hardcoded students) is superseded by this and no longer used — its `classes`/`readings`/`exercises` data is left in place, only `readings`/`exercises` are still used by the app (with their write access now gated by Supabase Auth instead of the old shared password).

## 2. Configure the app locally

```bash
cd english-dashboard-app
cp .env.example .env.local
```

Edit `.env.local` and paste your Supabase Project URL and anon key:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Then run it:

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (by default **http://localhost:5173**).

## 3. Deploy for free (Vercel)

1. Push this repo to GitHub (already done if you're reading this from the repo).
2. Go to [vercel.com](https://vercel.com), sign up with GitHub, and click **Add New -> Project**, then import this repository.
3. Set the **Root Directory** to `english-dashboard-app`.
4. Vercel auto-detects Vite; leave the build command (`npm run build`) and output directory (`dist`) as default.
5. Add the environment variables under **Settings -> Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy. Every push to the connected branch redeploys automatically.

Netlify or Cloudflare Pages work the same way (same build command/output directory, same two env vars) if you'd rather use one of those instead.

## Other commands

```bash
npm run build    # production build, output in dist/
npm run preview  # preview the production build locally
npm run lint     # lint the source with oxlint
```
