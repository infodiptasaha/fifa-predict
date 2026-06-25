# FIFA Predict — World Cup Prediction League

A full-stack prediction poll for World Cup matches: secure auth, blind voting
(community stats unlock only after you submit your own pick), automatic
scoring on result publish, and a live leaderboard with daily/weekly/monthly/
tournament filters.

Built with Next.js 16 (App Router), MongoDB/Mongoose, JWT auth in httpOnly
cookies, and Tailwind CSS v4.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack, Proxy)
- **Database**: MongoDB + Mongoose
- **Auth**: JWT in httpOnly cookies, bcrypt password hashing, email
  verification, password reset
- **Styling**: Tailwind CSS v4 ("Match Day Ledger" theme — pitch green,
  chalk white, scoreboard amber)
- **Validation**: Zod
- **Email**: Nodemailer (any SMTP provider)

## Project structure

```
src/
  app/
    api/              REST API routes (auth, matches, predictions, leaderboard, admin)
    (pages)/           UI routes: dashboard, predictions, results, leaderboard, admin/*
  contexts/            AuthContext, ThemeProvider (client-side React context)
  components/          Navbar, CountdownTimer, StatusBadge, ui/Button, ui/Card
  lib/                 env, mongodb connection, auth (JWT), crypto-utils (bcrypt/tokens),
                       session helpers, validation schemas, scoring logic, mailer, rate-limit
  models/              Mongoose schemas: User, Match, Prediction
  proxy.ts             Route protection (formerly middleware.ts in Next.js <16)
```

## Local setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up environment variables**

   ```bash
   cp .env.local.example .env.local
   ```

   Fill in `.env.local` with real values:

   | Variable | Description |
   |---|---|
   | `MONGODB_URI` | Your MongoDB connection string (Atlas or self-hosted). **Never commit this file.** |
   | `JWT_SECRET` | Random string for signing session tokens. Generate with `openssl rand -base64 48`. |
   | `EMAIL_TOKEN_SECRET` | Random string (reserved for future use / extra signing). |
   | `NEXT_PUBLIC_APP_URL` | Your app's URL, used in email links (`http://localhost:3000` locally). |
   | `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | SMTP credentials for verification/reset emails. If left blank, emails are logged to the server console instead of sent — fine for local dev. |

   > **Security note:** if a database connection string or any secret has
   > ever been pasted into a chat tool, ticket, email, or committed to git,
   > rotate it immediately in your provider's dashboard (e.g. MongoDB Atlas
   > → Database Access → edit user → new password) before using it here.

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000`.

4. **Create your first admin user**

   Registration always creates a `user`-role account. To get an admin:
   register normally, verify the email, then manually flip the role in
   MongoDB:

   ```js
   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
   ```

## Core flows implemented

- **Auth**: register → email verification → login (JWT in httpOnly cookie) →
  logout. Forgot/reset password with single-use, time-limited, hashed tokens.
- **Predictions**: one prediction per match (enforced by a unique Mongo
  index, not just app logic), editable until kickoff, blind community stats
  (you must submit your own pick before seeing percentages or totals).
- **Scoring**: publishing a result via the admin panel atomically grades
  every prediction for that match (3 pts correct winner/draw, 5 pts exact
  score, 0 wrong) and updates each user's aggregate stats.
- **Leaderboard**: aggregation pipeline over the Predictions collection,
  filterable by daily / weekly / monthly / tournament (all-time).
- **Admin**: manage fixtures, publish results, block/activate users.
- **Route protection**: `src/proxy.ts` redirects unauthenticated requests to
  `/login` and blocks non-admins from `/admin/*`; every sensitive API route
  re-checks the session server-side regardless (defense in depth — the UI
  checks are for UX only, not security boundaries).

## Known limitations / good next steps

- The in-memory rate limiter (`src/lib/rate-limit.ts`) resets on cold start
  and is per-instance — fine as a baseline, but swap in a distributed
  limiter (Upstash Redis, Vercel Firewall) before relying on it in
  production at scale.
- Team crests use emoji flags (`src/lib/flags.ts`) rather than official logos,
  to avoid federation/trademark licensing questions. Swap in licensed assets
  if you have rights to them.
- No push notifications or Excel/PDF export yet — the spec's "core" scope
  (auth + predictions + leaderboard + admin) is fully implemented; those are
  natural follow-ups.
- The dashboard's "already predicted?" check does one request per upcoming
  match shown. Fine at the current scale (5 matches), but a batched
  endpoint would be a cleaner follow-up if fixture lists grow much larger.

## Deploying to Vercel

1. Push this repository to GitHub (see below).
2. Import the repo in Vercel (vercel.com/new).
3. Add the environment variables from `.env.local.example` in
   **Project Settings → Environment Variables** — paste your real,
   rotated secrets there, never into git.
4. Deploy. Vercel builds with `next build` automatically; no extra config
   needed for the App Router.
5. Update `NEXT_PUBLIC_APP_URL` to your production URL so email links point
   to the right place.

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: FIFA Predict"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

`.env.local` is gitignored by default — double check `git status` before
your first commit to make sure no secrets are staged.
