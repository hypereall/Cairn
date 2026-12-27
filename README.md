# Hike-Aid — NH Peak Weather Guide

Live site: **[https://hypereall.github.io/Hike-Aid/](https://hypereall.github.io/Hike-Aid/)**

An installable, offline-capable hiking weather guide tailored for the **Belknap Range (Laconia, NH)** and the **White Mountains, NH** using live National Weather Service (`api.weather.gov`) forecasts.

## Peaks Included (16)
- **Belknap Range & Laconia (8):** Mount Major, Straightback Mountain, Belknap Mountain, Gunstock Mountain, Piper Mountain, Mount Rowe, Lockes Hill, Laconia (Valley Base)
- **White Mountains (8):** Mount Washington, Mount Adams, Mount Jefferson, Mount Lafayette, Mount Moosilauke, Mount Pierce, Mount Chocorua, Mount Willard

## Features
- **Live Parallel NWS Refresh + Caching:** Fetches all 14 unique NWS grid cells directly in parallel batches with automatic retry and partial-failure fallback—updating forecasts, hourly trends, **24h peak gusts**, **48h snowfall**, sky cover, and **active weather alerts** from `api.weather.gov`, caching in `localStorage`, and auto-refreshing when older than 30 minutes.
- **Summit Lapse-Rate & Wind Chill Engine:** Toggle between raw NWS grid elevation and summit-adjusted estimates (~3.5°F drop per 1,000 ft + ridge wind factor) with `GO` / `CAUTION` / `AVOID` hikeability scoring across 4 forecast windows.
- **Dynamic Sunrise / Sunset & Daylight Planner:** Year-round memoized NOAA solar calculation (EST/EDT aware) calibrated to each peak's coordinates so the turnaround planner stays accurate in every season.
- **Best 3-Hour Daylight Window Finder:** Highlights the calmest, driest upcoming daylight block inside the interactive 24-hour SVG chart.
- **Installable Offline PWA:** Includes [`manifest.json`](./manifest.json), [`sw.js`](./sw.js) (`hike-aid-shell-v3`), and [`icon.svg`](./icon.svg) — add to your iPhone/Android home screen for trailhead access even with spotty signal.
- **onX Backcountry & AllTrails Integration:** Bottom-left floating dock with verified direct onX Backcountry route links, AllTrails links, and Belknap Range Trails resources — plus per-peak buttons, Google Maps driving directions, **Copy GPS**, and shareable deep links (e.g. `#mount-lafayette`).
- **Hiker Profile (Local Demo Sign-In), Saved Guides & Trail Notes:** Bookmark favorite peaks, keep personal trip notes, and track checked winter gear per profile in browser `localStorage`. *(No passwords stored — wire to Supabase Auth, Firebase Auth, or Auth0 if adding real cross-device accounts.)*
- **Light / Dark / Auto Theme Toggle**, **°F/mph ↔ °C/km/h** unit switch, **Compare All** side-by-side table, and keyboard shortcuts (**`/`** to search peaks, **`Escape`** to close modals/popover).

## Repo Files
- [`index.html`](./index.html) — Self-contained web app with embedded Dec 27, 2026 NWS snapshot + live refresh logic
- [`manifest.json`](./manifest.json) — Web app manifest for mobile installation
- [`sw.js`](./sw.js) — Service Worker caching the app shell for offline trailhead access
- [`icon.svg`](./icon.svg) — Vector app icon & favicon
- [`.nojekyll`](./.nojekyll) — Direct static serving on GitHub Pages
- [`SECURITY.md`](./SECURITY.md) — Security scope and vulnerability reporting instructions
