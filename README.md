# resumen.ai

AI-powered resume (CV) evaluator that scores resumes against **ATS standards** and
**Harvard formatting recommendations**, helping professionals (especially in IT)
optimize their CVs to land interviews. Supports **English** and **Spanish**.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4
- **UI:** shadcn/ui (new-york style) on top of Radix UI primitives
- **Lint / Format:** Biome
- **Package manager:** pnpm
- **Backend / DB:** Supabase (Postgres) — stores evaluations for shareable links
- **AI:** OpenAI (GPT-4o)
- **PDF parsing:** pdfjs-dist

## Getting Started

```bash
pnpm install
cp .env.example .env.local   # then fill in your keys
pnpm dev
```

Apply the database schema in your Supabase project using the SQL in
`supabase/migrations/0001_init_evaluations.sql` (SQL Editor or Supabase CLI).

## Scripts

| Command        | Description                          |
| -------------- | ------------------------------------ |
| `pnpm dev`     | Start the dev server                 |
| `pnpm build`   | Production build                     |
| `pnpm start`   | Run the production build             |
| `pnpm lint`    | Biome lint                           |
| `pnpm format`  | Biome format (write)                 |
| `pnpm check`   | Biome lint + format + import sorting |

## Project Structure

```
src/
├── app/
│   ├── api/evaluate/route.ts   # POST: extract → analyze → persist (scaffold)
│   ├── r/[id]/page.tsx         # Public shareable report (/r/<share_slug>)
│   ├── layout.tsx              # Root layout (Toaster + TooltipProvider)
│   ├── page.tsx                # Landing / upload zone
│   └── globals.css             # Tailwind v4 theme tokens
├── components/ui/              # shadcn/ui (Radix-based) primitives
├── lib/
│   ├── supabase/               # client / server / admin Supabase clients
│   ├── openai.ts               # server-only OpenAI client
│   ├── constants.ts            # steps, categories, limits, locales
│   ├── env.ts                  # validated env access (lazy)
│   ├── usage.ts                # free-tier usage tracking (localStorage)
│   └── slug.ts                 # shareable-link slug generator
├── types/
│   ├── evaluation.ts           # domain model (scores, suggestions, records)
│   └── database.ts             # typed Supabase schema
└── ...
supabase/migrations/            # SQL schema
```

## Works with zero config (graceful degradation)

The app is fully usable before you add any keys, and progressively unlocks:

- **No `OPENAI_API_KEY`** → a local heuristic analyzer scores the resume so the
  full dashboard works offline. Add the key to switch to GPT-4o structured
  output. A failed live call also falls back to the heuristic rather than erroring.
- **No Supabase keys** → results render inline on the home page and the share
  button is disabled. Add the keys to persist results and enable `/r/<slug>`
  shareable links.

## Architecture Notes

- **Auth-ready:** the `evaluations` table includes a nullable `user_id` (FK to
  `auth.users`) and the Supabase server client is wired with cookies, so user
  accounts can be added later without migrating existing data.
- **Shareable links:** results are persisted with an unguessable `share_slug`;
  public read access is granted via RLS, while writes use the service role key.
- **Usage limits:** the MVP gates free evaluations client-side; the same surface
  can later be enforced server-side (IP/account) before payments are integrated.
