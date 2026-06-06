# resumen.ai

**AI-powered resume evaluator** that scores CVs against **ATS (Applicant Tracking System) standards** and **Harvard formatting recommendations**. Built for IT professionals who need actionable feedback — not generic advice — to get past automated filters and land interviews.

Supports **English** and **Spanish** end to end (UI, AI prompts, and downloadable reports).

---

## Problem & Solution

### The problem

Most resumes never reach a human recruiter. Applicant Tracking Systems reject or rank candidates before anyone reads their CV. At the same time, even strong candidates often lose points on:

- **ATS incompatibility** — wrong structure, missing keywords, unreadable sections for parsers
- **Formatting issues** — layouts that look fine visually but fail Harvard-style professional standards
- **Weak bullet points** — vague responsibilities instead of measurable impact
- **No feedback loop** — candidates guess what to fix without a clear, scored breakdown

Professional resume review is expensive, slow, and not available on demand.

### Our solution

**resumen.ai** gives instant, structured resume feedback in under a minute:

1. **Upload a PDF** — no account required for the first evaluation; text extraction runs in the browser (your file never leaves the client until analysis).
2. **Get an ATS readiness score (0–100)** with a breakdown across formatting, grammar, and keyword coverage.
3. **Receive Before & After suggestions** — concrete rewrites with severity levels and explanations.
4. **Share or download** — public share links with OpenGraph previews, plus a Markdown report export.
5. **Scale with accounts & billing** — sign in to save history; upgrade to **Pro** for unlimited evaluations via Stripe.

The app is designed to **work immediately without API keys** (demo/heuristic mode) and unlock full capabilities as you configure Supabase, OpenAI, and Stripe.

---

## Features

| Area | Capability |
|------|------------|
| **Upload** | Drag-and-drop PDF zone, file type/size validation, accessible keyboard flow |
| **Privacy** | Client-side PDF text extraction (`pdfjs-dist`); no server upload of raw PDFs |
| **Progress UI** | Animated pipeline: Uploading → Extracting → AI Analysis → Generating Report |
| **Scoring** | Overall ATS score + per-category breakdown (formatting, grammar, ATS keywords) |
| **Keywords** | Detected vs. missing ATS keyword lists |
| **Suggestions** | Filterable Before & After cards with copy-to-clipboard and severity badges |
| **i18n** | Full EN/ES dictionary; locale toggle on the landing page |
| **Shareable reports** | Persisted evaluations at `/r/<slug>` with dynamic OG/Twitter cards |
| **Export** | Download evaluation as localized Markdown |
| **Usage limits** | 1 free evaluation for anonymous/non-Pro users; Pro = unlimited |
| **Auth** | Email/password via Supabase Auth; session refresh via Next.js 16 `proxy.ts` |
| **Account** | Protected `/account` page with evaluation history |
| **Billing** | Stripe Checkout + Billing Portal; webhook-synced `free` / `pro` plans |
| **Resilience** | Mock/heuristic analyzer when OpenAI is missing; inline results when Supabase is missing |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling** | Tailwind CSS v4, shadcn/ui (new-york / Radix UI) |
| **Lint / format** | Biome |
| **Package manager** | pnpm |
| **Backend (API)** | Next.js Route Handlers & Server Actions (Node.js runtime) |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (`@supabase/ssr`) |
| **AI** | OpenAI GPT-4o (structured JSON output, Zod validation) |
| **PDF** | `pdfjs-dist` (client-side worker copied on `postinstall`) |
| **Payments** | Stripe Checkout, Billing Portal, signed webhooks |
| **Validation** | Zod |
| **Toasts / UX** | Sonner |

---

## Prerequisites

Before running the project locally, install:

| Tool | Version | Notes |
|------|---------|-------|
| **Node.js** | ≥ 18 | Required by Next.js and Stripe SDK |
| **pnpm** | ≥ 8 | `npm install -g pnpm` |
| **Supabase account** | — | Free tier is enough for development |
| **OpenAI API key** | — | Optional at first (heuristic fallback) |
| **Stripe account** | — | Optional; needed for live paywall |
| **Stripe CLI** | — | Optional; for local webhook forwarding |

---

## Getting Started

### 1. Clone and install (frontend + backend)

The frontend and backend live in a **single Next.js app**. API routes and Server Actions are colocated under `src/app/`.

```bash
git clone <your-repo-url> resumen-ai
cd resumen-ai
pnpm install
```

`postinstall` copies the matching `pdfjs-dist` worker into `/public` automatically.

### 2. Environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

| Variable | Required | Scope | Description |
|----------|----------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | For persistence & auth | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For persistence & auth | Public | Supabase anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | For persistence & auth | **Server only** | Bypasses RLS for API writes & webhooks |
| `OPENAI_API_KEY` | For live AI | **Server only** | Enables GPT-4o analysis |
| `OPENAI_MODEL` | No | Server | Defaults to `gpt-4o` |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public | Base URL for share links (no trailing slash) |
| `STRIPE_SECRET_KEY` | For billing | **Server only** | Stripe secret key |
| `STRIPE_PRICE_ID` | For billing | Server | Recurring price ID for Pro subscription |
| `STRIPE_WEBHOOK_SECRET` | For billing | **Server only** | Webhook signing secret |

> **Security:** Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, or Stripe secrets to the client.

### 3. Backend: Supabase setup

#### 3.1 Create a project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Copy **Project URL** and **anon key** into `.env.local`.
3. Copy the **service_role** key into `SUPABASE_SERVICE_ROLE_KEY`.

#### 3.2 Run database migrations

Apply SQL migrations **in order** via **SQL Editor** (Dashboard) or Supabase CLI:

```bash
# Option A — Supabase CLI (if linked)
supabase db push

# Option B — Manual: run each file in the SQL Editor
#   supabase/migrations/0001_init_evaluations.sql
#   supabase/migrations/0002_billing_profiles.sql
```

**What gets created:**

- `evaluations` — stores AI results, share slugs, optional `user_id`
- `profiles` — user plan (`free` / `pro`), Stripe customer ID
- RLS policies (public read on evaluations; users read own profile)
- Trigger to auto-create a profile on signup

#### 3.3 Enable Auth (email + password)

In Supabase Dashboard → **Authentication** → **Providers**:

1. Enable **Email** provider.
2. For local dev, you may disable **Confirm email** to skip inbox verification (or keep it on and use the confirmation link).
3. Under **URL Configuration**, set:
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs:** `http://localhost:3000/auth/callback`

### 4. Backend: OpenAI (optional but recommended)

1. Create an API key at [platform.openai.com](https://platform.openai.com).
2. Set `OPENAI_API_KEY` in `.env.local`.

Without it, the app uses a **local heuristic analyzer** so the full UI still works for demos.

### 5. Backend: Stripe (optional — paywall)

1. In [Stripe Dashboard](https://dashboard.stripe.com) → **Products**, create a recurring **Price** (e.g. monthly Pro plan).
2. Copy the **Price ID** → `STRIPE_PRICE_ID`.
3. Copy **Secret key** (test mode) → `STRIPE_SECRET_KEY`.
4. Forward webhooks locally:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the webhook signing secret (`whsec_…`) → `STRIPE_WEBHOOK_SECRET`.

For production, register `https://your-domain.com/api/stripe/webhook` in the Stripe Dashboard and subscribe to:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

### 6. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

**Quick smoke test (no keys):** upload a PDF → see heuristic score and inline dashboard.

**Full stack test:** configure Supabase + OpenAI → evaluation persists → redirect to `/r/<slug>` → share link works.

**Auth test:** sign up at `/login` → run evaluation while signed in → view history at `/account`.

**Billing test:** hit free limit → upgrade via Stripe test card `4242 4242 4242 4242` → webhook sets plan to `pro`.

### 7. Production build

```bash
pnpm build
pnpm start
```

Set all env vars in your host (Vercel, Railway, etc.). Update Supabase redirect URLs and Stripe webhook endpoint to your production domain.

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Next.js dev server (frontend + API) |
| `pnpm build` | Production build |
| `pnpm start` | Run production server |
| `pnpm lint` | Biome lint |
| `pnpm format` | Biome format (write) |
| `pnpm check` | Biome lint + format + import sorting |

---

## API & Routes

| Path | Method | Description |
|------|--------|-------------|
| `/` | GET | Landing page + resume evaluator |
| `/login` | GET | Sign in / sign up |
| `/account` | GET | Protected evaluation history + billing |
| `/r/[slug]` | GET | Public shareable evaluation report |
| `/auth/callback` | GET | Supabase OAuth/email confirmation exchange |
| `/api/evaluate` | POST | Analyze resume text, persist result |
| `/api/stripe/webhook` | POST | Stripe subscription → profile plan sync |

**Evaluate request body:**

```json
{
  "text": "<extracted resume text>",
  "locale": "en",
  "fileName": "resume.pdf"
}
```

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── evaluate/route.ts      # POST: AI analysis + Supabase persist
│   │   └── stripe/webhook/route.ts
│   ├── auth/
│   │   ├── actions.ts             # signIn, signUp, signOut
│   │   └── callback/route.ts
│   ├── billing/actions.ts         # Stripe Checkout & Portal
│   ├── account/page.tsx           # History + plan management
│   ├── login/page.tsx
│   ├── r/[id]/
│   │   ├── page.tsx               # Shareable report
│   │   └── opengraph-image.tsx    # Dynamic OG image
│   ├── layout.tsx
│   ├── page.tsx                   # Landing
│   └── globals.css
├── components/
│   ├── auth/                      # AuthForm, UserMenu
│   ├── dashboard/                 # Score ring, suggestions, share, download
│   ├── evaluation/                # Upload flow, progress, paywall
│   ├── landing/
│   ├── upload/
│   └── ui/                        # shadcn/ui primitives
├── lib/
│   ├── analysis/                  # OpenAI + mock analyzer, prompts, schema
│   ├── supabase/                  # client, server, admin, proxy session refresh
│   ├── auth.ts                    # getCurrentUser
│   ├── billing.ts                 # plan, Stripe customer
│   ├── evaluations.ts             # persist + fetch
│   ├── stripe.ts                  # Stripe client
│   ├── pdf.ts                     # Client-side PDF extraction
│   ├── i18n.ts                    # EN/ES dictionary
│   └── ...
├── proxy.ts                       # Next.js 16 session refresh (ex-middleware)
└── types/
    ├── evaluation.ts
    └── database.ts
supabase/migrations/               # PostgreSQL schema
scripts/copy-pdf-worker.mjs        # Syncs pdfjs worker to /public
```

---

## Graceful Degradation

The app runs at every configuration level:

| Missing config | Behavior |
|----------------|----------|
| No `OPENAI_API_KEY` | Heuristic/mock analyzer; full dashboard still renders |
| OpenAI call fails | Automatic fallback to heuristic (no hard error) |
| No Supabase keys | Results shown inline on `/`; share button disabled |
| No Stripe keys | Paywall shows "coming soon"; sign-in and 1 free eval still work |
| Signed in, not Pro | 1 free evaluation (client-side gate), then paywall |
| Pro plan | Unlimited evaluations |

---

## Architecture Notes

- **Single deployable unit:** Next.js serves React UI and server APIs together; no separate backend repo.
- **Client-side PDF parsing:** Reduces server load and keeps raw files off the server until only extracted text is sent to `/api/evaluate`.
- **Structured AI output:** GPT-4o returns JSON validated with Zod; scores are clamped to 0–100.
- **Session management:** `src/proxy.ts` refreshes Supabase auth cookies on navigation (Next.js 16 Proxy convention).
- **RLS + service role:** Public can read evaluations by slug; writes and webhooks use the service role key.
- **Billing sync:** Stripe webhooks update `profiles.plan`; checkout attaches `stripe_customer_id` per user.

---

## Environment Checklist

Use this before going live:

- [ ] Supabase migrations applied (`0001`, `0002`)
- [ ] Supabase Auth redirect URLs include production domain
- [ ] `NEXT_PUBLIC_SITE_URL` set to production URL
- [ ] OpenAI key with sufficient quota
- [ ] Stripe live keys + production webhook endpoint
- [ ] All secrets set in hosting provider (not in git)

---

## License

Private project — all rights reserved unless otherwise specified.
