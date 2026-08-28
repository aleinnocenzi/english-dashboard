# English Learning Dashboard (React)

A React + Vite port of `english-dashboard.html`. Mirrors all of the original functionality:

- Student selector (Héctor / Ricardo), each with their own dashboard (progress bar, completed classes, total points, and star ratings for Reading/Speaking/Grammar/Vocabulary).
- Readings section per student, showing each saved reading together with any exercises linked to the same Lectura/Sesión.
- Password-protected admin panel (⚙️ button, default password `marifer2025`, changeable — see below) with three tabs:
  - **Clases**: register a class (student, lectura, sesión, star ratings, tasks) and view the full class history.
  - **Lecturas**: add/edit a reading.
  - **Ejercicios**: add an exercise linked to a lectura/sesión.

Data is persisted in a **Supabase** (Postgres) database instead of `localStorage`, so all 4 of you see the same data from any device.

## Architecture

- **Frontend**: static React app (Vite build), hosted for free on **Vercel** (or Netlify/Cloudflare Pages — any static host works).
- **Database + API**: **Supabase** free tier (Postgres). The frontend talks to Supabase directly using its public "anon" key.
- **Admin password**: checked **server-side** in Postgres (via a `SECURITY DEFINER` SQL function), not just in the browser. Direct table writes from the browser are blocked by Row Level Security — the only way to write data is through the password-checked functions in `supabase/schema.sql`. This is stricter than the original file, which only had a client-side JS password check.

Both Supabase and Vercel free tiers comfortably support a handful of users with light traffic — no cost expected for this use case.

## 1. Create the Supabase project (one-time)

1. Go to [supabase.com](https://supabase.com), sign up (free), and create a new project.
2. Open **SQL Editor** in the project dashboard, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `classes`, `readings`, `exercises` tables plus the password-protected functions, and seeds the admin password (`marifer2025`).
3. To change the admin password later, run in the SQL editor:
   ```sql
   update app_config set value = 'your-new-password' where key = 'admin_password';
   ```
4. Go to **Project Settings -> API** and copy:
   - **Project URL**
   - **anon public** key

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
