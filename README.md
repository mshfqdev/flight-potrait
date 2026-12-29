# FLIGHTPORTRAIT · MY

A map-free, editorial overhead aircraft portrait gallery PWA for **Penang (PEN)** and **Kuala Lumpur (KUL)**.

## Features

- **Editorial Aircraft Gallery**: Side-profile SVG aircraft renditions with airline liveries (Malaysia Airlines, AirAsia group, Firefly, Batik Air, Singapore Airlines, Scoot, Emirates, Qatar Airways, Cathay Pacific, HK Express, ZIPAIR, Juneyao Air, and more) oriented left/right based on live heading.
- **2-Hour Chronological Timeline**: Organizes flights into three sections separated by thin dividers:
  1. **In the Sky Now** — Live airborne aircraft within 50 km
  2. **Upcoming · Next 2 Hours** — Scheduled departures & arrivals sorted soonest first
  3. **Recent · Past 2 Hours** — Departures & arrivals from the past 2 hours sorted most recent first
- **Movement Filtering**: Filter by **All**, **Departure**, **Arrival**, or **Fly-by**, scoped strictly to the active airport (`PEN` or `KUL`).
- **Manual Refresh & Smart Caching**: Zero auto-refresh polling. Airport schedules are cached for 2 hours to stay within free-tier API quotas.
- **BYOK API Key**: Enter your personal AirLabs API key directly in the app (**API Key** button)—stored only in your browser's `localStorage`.
- **Three Poster Themes**: **Crimson**, **Midnight**, and **Ivory**.

## Local Development

```bash
bun install
bun run dev       # Vite dev server
bun run server    # Express API server on port 3001
```

For production build:

```bash
bun run build
npm start         # Serves dist/ and /api/* via server.js
```

Optionally copy `.env.example` to `.env` if you want to provide `AIRLABS_API_KEY` server-side. Never commit `.env`.

## Deployment

Deployed on Google Cloud Run (`https://my-skyradar.cloud.run`).
