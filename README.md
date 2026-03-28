# 巡 Meguri — Japan Trip Planner

A static single-page app for international tourists planning Japan trips. Pick a destination to see a live 10-day weather forecast, a go/no-go travel recommendation, transportation routes, and links to official local websites.

**Live site:** deploy via Netlify (see below)
**GitHub:** [github.com/alifianmahardhika/meguri](https://github.com/alifianmahardhika/meguri)

---

## Tech stack

| Layer | Tool |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Routing | React Router 7 (`HashRouter`) |
| Weather | [Open-Meteo](https://open-meteo.com) — free, no API key |
| Package manager | Bun |

---

## Getting started

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # production build → dist/
```

---

## Deploying to Netlify

1. Push this repo to GitHub.
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → connect the repo.
3. Netlify reads `netlify.toml` automatically — no manual configuration needed.

Every push to `main`/`master` triggers a new deploy. Pull requests get a preview URL.

---

## Project structure

```
src/
├── main.tsx                  # Entry point + HashRouter
├── index.css                 # Tailwind v4 @import + @theme tokens
├── App.tsx                   # Route layout (Header → page → Footer)
├── types/index.ts            # Shared TypeScript interfaces
├── data/
│   ├── destinations.ts       # Destination metadata (name, coords, etc.)
│   ├── links.ts              # Official website links per destination
│   └── routes.ts             # Transport routes per destination
├── lib/
│   ├── weather.ts            # Open-Meteo fetch + WMO code mapping
│   └── recommendation.ts     # Weather scoring → great/good/fair/poor
├── hooks/
│   └── useWeather.ts         # React hook wrapping the weather API
├── pages/
│   └── HomePage.tsx          # Destination selector + detail view
└── components/
    ├── layout/               # Header, Footer
    ├── destination/          # DestinationDetail, WeatherForecast,
    │                         # WeatherDay, Recommendation, RouteOptions
    └── ui/                   # WeatherIcon, LoadingSpinner, Badge
```

---

## How to add a destination

Adding a destination touches **three files** — no component changes needed.

### 1. Add the destination — `src/data/destinations.ts`

Copy an existing entry and fill in the details:

```ts
{
  id: 'nara',                         // URL slug — lowercase, hyphens only
  name: 'Nara',                       // Display name (English)
  nameJa: '奈良',                     // Display name (Japanese)
  region: 'Kansai',                   // Region label shown in the selector
  description: 'Home to freely roaming deer and some of Japan\'s oldest temples...',
  highlights: ['Todai-ji', 'Nara Park', 'Kasuga-taisha', 'Naramachi'],
  lat: 34.6851,                       // Decimal degrees — get from Google Maps
  lon: 135.8050,
  imageUrl: 'https://images.unsplash.com/photo-XXXXXXXX?w=800&q=80',
  links: destinationLinks['nara'],    // points to the links file below
},
```

> **Tip:** Get exact coordinates from Google Maps — right-click a location → the coordinates are shown at the top of the context menu.

### 2. Add official site links — `src/data/links.ts`

Add a new block to the `destinationLinks` record. Keep entries aligned for easy scanning:

```ts
  nara: [
    { name: 'Todai-ji Temple',    url: 'https://www.todaiji.or.jp/english/' },
    { name: 'Nara Tourism',       url: 'https://narashikanko.or.jp/en/' },
  ],
```

If there are no known official sites yet, use an empty array:

```ts
  nara: [],
```

### 3. Add transport routes — `src/data/routes.ts`

Add one entry per route to/from the destination. Each entry needs:

```ts
{
  id: 'kyoto-nara-train',           // unique — use "origin-destination-method"
  destinationId: 'nara',            // must match the id in destinations.ts
  origin: 'Kyoto',                  // departure city/station
  method: 'train',                  // 'shinkansen' | 'train' | 'bus' | 'ferry' | 'flight'
  duration: '0h 45m',
  price: '¥720',
  jrPass: true,                     // whether JR Pass covers this route
  notes: 'JR Nara Line',            // optional — operator or line name
},
```

That's it — the destination will appear in the selector grouped under its region, and the weather forecast will load automatically from its coordinates.

---

## How the weather scoring works

Each of the 10 forecast days is scored 0–10:

| Condition | Deduction |
|---|---|
| Thunderstorm (WMO ≥ 95) | −6 |
| Rain / snow showers (WMO ≥ 80) | −4 |
| Rain (WMO ≥ 61) | −4 |
| Drizzle (WMO ≥ 51) | −2 |
| Fog (WMO ≥ 45) | −1 |
| Precipitation > 20 mm | −3 |
| Precipitation > 10 mm | −2 |
| Precipitation > 5 mm | −1 |
| Temp max > 35 °C | −2 |
| Temp max > 32 °C | −1 |
| Temp max < 0 °C | −2 |
| Temp max < 5 °C | −1 |

The 10-day average score maps to a recommendation level:

| Score | Level |
|---|---|
| 8–10 | Excellent (great) |
| 6–7.9 | Good |
| 4–5.9 | Fair |
| 0–3.9 | Poor |

Scoring logic lives in `src/lib/recommendation.ts`.

---

## Contributing

Contributions are welcome — new destinations, corrected links, UI improvements, or bug fixes.

1. Fork the repo
2. Create a branch: `git checkout -b feat/add-nara`
3. Make your changes and run `bun run build` to verify
4. Open a pull request

---

## Credits

- Weather data: [Open-Meteo](https://open-meteo.com) (free, open-source)
- Transport prices are indicative — always check current fares before travelling
- Made by [alifianmahardhika](https://github.com/alifianmahardhika)
