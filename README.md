# AgriGrocer

A multi-vendor marketplace connecting Kenyan smallholder farmers directly with customers — browse produce by category, buy from verified farms, and track government agricultural subsidies. Built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui and Supabase.

## Features

- **Storefront** — browse and search fresh produce by category, price, and vendor
- **Cart & checkout** — M-Pesa, card, or cash-on-delivery, with order tracking
- **Vendor dashboard** — farmers manage their own listings, stock, and incoming orders
- **Admin dashboard** — approve vendors, moderate listings, and publish subsidy programmes
- **Subsidies directory** — government grants and support programmes for farmers
- **Authentication & roles** — Supabase Auth with `customer` / `vendor` / `admin` roles enforced via Postgres RLS

## Tech stack

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Radix primitives)
- [Supabase](https://supabase.com/) (Postgres, Auth, Storage, Row-Level Security)
- [React Router](https://reactrouter.com/), [TanStack Query](https://tanstack.com/query), [Zod](https://zod.dev/), [Sonner](https://sonner.emilkowal.ski/) for toasts

## Getting started

### Prerequisites

- Node.js 18+ and npm
- A [Supabase](https://supabase.com/) project (free tier is fine)

### Setup

```sh
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# then edit .env with your Supabase project's URL and anon/public key
# (Project Settings → API in the Supabase dashboard)

# 3. Apply the database schema
# Run the SQL files in supabase/migrations against your Supabase project,
# either via the Supabase SQL editor or the Supabase CLI:
#   supabase db push

# 4. Start the dev server
npm run dev
```

The app runs at `http://localhost:8080`.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode build (useful for debugging build output) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint over the project |
| `npm test` | Run the test suite once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |

Before shipping, it's also worth running a full type-check, since `vite build` alone does not fail on type errors:

```sh
npx tsc --noEmit -p tsconfig.app.json
```

## Environment variables

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/public API key (safe for client-side use; access is enforced by RLS policies, not by keeping this secret) |
| `VITE_SUPABASE_PROJECT_ID` | Your Supabase project reference ID |

`.env` is git-ignored — never commit real credentials. Use `.env.example` as a template.

## Deployment

This is a static single-page app produced by `npm run build` (output in `dist/`). It can be deployed to any static host (Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, etc.):

1. Set the three `VITE_SUPABASE_*` environment variables in your host's dashboard.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Configure the host to rewrite all routes to `/index.html` (this is a client-side-routed SPA using React Router).

## Project structure

```
src/
  components/        Shared UI (Header, Footer, Layout, ProductCard, ProtectedRoute)
  components/ui/      shadcn/ui primitives actually used by the app
  contexts/           AuthContext (Supabase session/roles) and CartContext (localStorage cart)
  integrations/supabase/  Generated Supabase client + database types
  lib/                Formatting helpers, product image resolution, className utils
  pages/              Route-level page components
  types/              Shared domain types derived from the Supabase schema
supabase/
  migrations/         SQL migrations defining the schema and RLS policies
```
