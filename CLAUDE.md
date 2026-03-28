# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Dev server at localhost:5173
bun run build        # Type-check (tsc -b) + bundle (vite build) → dist/
bun run lint         # ESLint check
bun run preview      # Preview production build locally
bun run check-links  # Validate unverified URLs in src/data/links.ts
```

## Architecture

**Meguri** is a static React 19 + TypeScript SPA for Japan travel planning. No backend — data is hardcoded in `src/data/`, weather comes from the free Open-Meteo API (no key needed).

### Routing

Uses `HashRouter` (required for Netlify static hosting). Routes defined in `src/App.tsx`:
- `/` → redirects to first destination
- `/:id` → `HomePage` with `DestinationDetail`
- `*` → `NotFoundPage`

### Data Layer (`src/data/`)

All destination content lives in three files — no component changes needed when adding destinations:

- **`destinations.ts`** — Destination metadata (id, name, nameJa, region, lat/lon, imageUrl, highlights)
- **`links.ts`** — Official website URLs per destination; links with `verified: true` are skipped by `check-links`
- **`routes.ts`** — Transport routes with method, duration, price (¥), JR Pass eligibility

### Business Logic (`src/lib/`)

- **`weather.ts`** — Fetches Open-Meteo 10-day forecast, caches in `sessionStorage` (30-min TTL), maps WMO codes to labels/icons
- **`recommendation.ts`** — Scores each day 0–10 (penalties for rain, thunderstorms, extreme temps), averages to a `great/good/fair/poor` recommendation

### Key Types (`src/types/index.ts`)

`Destination`, `DestinationLink` (with optional `verified`), `Route`, `WeatherDay`, `WeatherData`, `Recommendation`

### Styling

Tailwind CSS v4 with `@theme` custom tokens in `src/index.css`. Key tokens: `--color-background` (#faf8f5), `--color-ink` (#1a1a2e), `--color-vermillion` (#c0392b). No `tailwind.config.js` — config is in CSS.

### Deployment

Netlify auto-deploys on push to main/master. Config in `netlify.toml`: runs `bun run build`, publishes `dist/`.

## Adding a Destination

1. Add entry to `src/data/destinations.ts`
2. Add links to `src/data/links.ts` (use `verified: true` for manually confirmed URLs)
3. Add routes to `src/data/routes.ts`

## Link Checker

`bun run check-links` validates all unverified URLs in `links.ts`. Interactively prompts to mark passing links as `verified: true` or remove failing ones.
