# LinkGuard

A website health scanner that runs on autopilot. Anyone can run a free
instant scan on the homepage. Paying customers get their site rescanned
automatically every week, with results emailed to them — no dashboard
required, no manual work on your end after setup.

## What's built and working

- **Live scanner** (`/pages/api/scan.js` + `/lib/scanEngine.js`) — checks
  broken links, missing alt text, missing title/meta description, viewport
  tag, and page load time. Anyone can run this free from the homepage.
- **Database** (Supabase/Postgres, schema in `/supabase/schema.sql`) — stores
  accounts, monitored sites, and scan history.
- **Free-tier signup** (`/pages/api/sites.js`) — after a free scan, a visitor
  can enter their email to have that site rescanned monthly, automatically.
- **Paid billing** (`/pages/api/checkout.js` + `/pages/api/stripe/webhook.js`)
  — the Starter and Agency pricing buttons create a real Stripe Checkout
  session. The webhook keeps each account's plan and status in sync
  automatically — no manual invoicing, ever.
- **Weekly automation** (`/pages/api/cron/weekly-scan.js` + `vercel.json`) —
  a Vercel Cron job scans every monitored site once a week (paid tiers every
  run, free tier roughly monthly) and emails the report via Resend. Free-tier
  reports with issues automatically include an upgrade nudge — the email
  itself is the upsell, no manual follow-up needed.
- **SEO basics** — Open Graph/Twitter meta tags, JSON-LD structured data,
  and dynamic `robots.txt`/`sitemap.xml` so search engines can actually find
  and index the site.
- **Ready-to-post launch content** in `/marketing/` — a Product Hunt post,
  community launch posts (Reddit, Indie Hackers, Twitter), and cold
  outreach/affiliate templates. These need your product URL dropped in and
  your own voice, but the structure and copy are done.

This is the actual recurring-revenue machine, not a mockup — once it's
configured, a customer can sign up, pay, and start receiving reports without
you touching anything.

## Setup — do this in order

You'll need free accounts on: **Supabase**, **Stripe**, **Resend**, and
**Vercel**. Total cost to run this at a few hundred customers: likely
$0–20/month (Stripe only takes a cut of revenue you've already collected).

### 1. Database (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor → New query**, paste the contents of
   `supabase/schema.sql`, and run it. This creates the `accounts`, `sites`,
   and `scans` tables.
3. Go to **Settings → API** and copy:
   - **Project URL** → this is `SUPABASE_URL`
   - **service_role key** (not the anon key) → this is
     `SUPABASE_SERVICE_ROLE_KEY`

   The service role key is powerful — it bypasses all access rules. It's
   only ever used server-side in this project, never sent to the browser,
   but keep it out of version control (it's already excluded via
   `.env*.local` in `.gitignore`).

### 2. Email (Resend)

1. Create a free account at [resend.com](https://resend.com) (3,000
   emails/month free).
2. Add and verify a domain under **Domains** (or use their test domain while
   developing).
3. Go to **API Keys** and create one → this is `RESEND_API_KEY`.
4. Set `EMAIL_FROM` to an address on your verified domain, e.g.
   `LinkGuard <reports@yourdomain.com>`.

### 3. Billing (Stripe)

1. Create a free Stripe account at [stripe.com](https://stripe.com).
2. Go to **Product catalog → Add product**. Create two products:
   - "LinkGuard Starter" — recurring price, $9/month
   - "LinkGuard Agency" — recurring price, $29/month
3. For each, copy the **Price ID** (starts with `price_...`) into
   `STRIPE_PRICE_STARTER` and `STRIPE_PRICE_AGENCY`.
4. Go to **Developers → API keys** and copy the **Secret key** → this is
   `STRIPE_SECRET_KEY`.
5. You'll set up the webhook (`STRIPE_WEBHOOK_SECRET`) in step 5, after
   you've deployed — Stripe needs a live URL to send events to.

### 4. Deploy to Vercel

1. Push this project to a GitHub repo:
   ```bash
   cd linkguard
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/linkguard.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
   Framework preset auto-detects as **Next.js** — leave defaults as-is.
3. Before deploying, add all the environment variables from `.env.example`
   under **Environment Variables** (you can leave `STRIPE_WEBHOOK_SECRET`
   blank for now). Set `CRON_SECRET` to any random string — a password
   generator output works fine.
4. Click **Deploy**.
5. Once deployed, add your domain under **Settings → Domains** and follow
   the DNS instructions shown there.
6. Update `NEXT_PUBLIC_SITE_URL` in the project's environment variables to
   your real domain, then redeploy (**Deployments → ⋯ → Redeploy**) so it
   takes effect.

### 5. Connect the Stripe webhook

1. In Stripe, go to **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://yourdomain.com/api/stripe/webhook`
3. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. After creating it, copy the **Signing secret** (starts with `whsec_...`)
   into Vercel's `STRIPE_WEBHOOK_SECRET` environment variable, then redeploy.

### 6. Test it end-to-end

1. Visit your live site, run a free scan on your own domain.
2. Enter an email in "monitor this monthly" — confirm a new row appears in
   Supabase's `sites` table (Table Editor → sites).
3. Click "Get started" on the Starter plan, use a
   [Stripe test card](https://docs.stripe.com/testing) (`4242 4242 4242 4242`,
   any future date, any CVC) — confirm the `accounts` table updates the
   `plan` to `starter` after checkout completes.
4. In Vercel, go to your project → **Cron Jobs** and manually trigger
   `/api/cron/weekly-scan` to test the email flow without waiting a week.

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in your keys
npm run dev
```

Visit `http://localhost:3000`. Stripe webhooks won't reach localhost
automatically — use the [Stripe CLI](https://docs.stripe.com/stripe-cli)
(`stripe listen --forward-to localhost:3000/api/stripe/webhook`) if you want
to test billing locally.

## Honest limitations to know about

- **Vercel Hobby's function timeout is 10 seconds.** The weekly cron loops
  through every monitored site sequentially, scanning and emailing each one.
  With a handful of sites this is fine; once you have enough customers that
  a full pass takes longer than 10 seconds, the cron will start timing out
  partway through. At that point, either upgrade to Vercel Pro (60s+ function
  timeout) or split the cron into batches (e.g. scan sites where `id` starts
  with a specific character range per run). This is a "nice problem to
  have" — it means you have paying customers.
- **The scanner checks a maximum of 15 links per page**, for the same
  timeout reason. Raise `MAX_LINKS_TO_CHECK` in `lib/scanEngine.js` once
  you're on a plan with longer function timeouts.
- **The dashboard (`/dashboard`) has no real authentication.** It looks up
  sites by email address alone — anyone who knows (or guesses) a customer's
  email can view their monitored sites and scan history. There's no
  sensitive data in there today (just URLs and health scores), so this is a
  reasonable trade-off for an MVP, but don't extend it to show anything more
  sensitive without adding real auth (e.g. Supabase Auth's magic links)
  first.
- **Free tier monthly cadence rides on the same weekly cron**, filtered in
  code by `last_scanned_at` — this keeps the whole system on one schedule
  instead of two, but means free-tier timing is approximate (accurate to
  within a week), not exact-to-the-day.

## Project structure

```
linkguard/
├── pages/
│   ├── index.js              → landing page, live scan UI, pricing
│   ├── dashboard.js           → no-login "look up my sites" page
│   ├── success.js             → post-checkout confirmation page
│   ├── _app.js                 → fonts + global styles
│   └── api/
│       ├── scan.js             → live free scan endpoint
│       ├── sites.js            → free-tier "monitor this" signup
│       ├── my-sites.js         → dashboard data lookup by email
│       ├── checkout.js         → creates Stripe Checkout sessions
│       ├── stripe/
│       │   └── webhook.js      → keeps billing state in sync
│       └── cron/
│           └── weekly-scan.js  → the automated engine (Vercel Cron target)
├── lib/
│   ├── scanEngine.js           → shared scan logic (used by scan.js + cron)
│   ├── supabase.js             → server-side database client
│   ├── stripe.js                → server-side Stripe client
│   └── email.js                  → Resend client + report email template
├── supabase/
│   └── schema.sql               → run once in Supabase's SQL editor
├── styles/globals.css
├── vercel.json                  → registers the weekly cron job
└── .env.example
```
