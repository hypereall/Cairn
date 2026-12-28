# Hike-Aid — NH Peak Weather Guide

Live site: **[https://hypereall.github.io/Hike-Aid/](https://hypereall.github.io/Hike-Aid/)**

An installable, offline-capable hiking weather guide tailored for the **Belknap Range 12 (Laconia, NH)** and the **White Mountains, NH** using live National Weather Service (`api.weather.gov`) forecasts.

## Peaks Included (25)
- **Belknap Range 12 & Laconia (14):**
  - *Official Belknap 12:* Belknap Mountain, Gunstock Mountain, Piper Mountain, Mount Klem, Mount Mack, West Quarry Mountain, Straightback Mountain, Mount Rand, Mount Major, Mount Rowe, Mount Anna, Whiteface Mountain (Belknap)
  - *Area Extras:* Lockes Hill, Laconia (Valley Base)
- **White Mountains (11):** Mount Washington, Mount Adams, Mount Jefferson, Mount Lafayette, Mount Moosilauke, Mount Pierce, Mount Chocorua, Mount Willard, Flat Mountain Pond, Slippery Brook, Sandwich Mountain (Drakes Brook)

## Features
- **Grey, Blue & Cyan Mountain Sunrise Theme:** Light (*Alpine Dawn*) and Dark (*Pre-Dawn Ridge*) modes with an Auto/Light/Dark toggle.
- **Live Parallel NWS Refresh + Caching:** Fetches all unique NWS grid cells directly in parallel batches with automatic retry and partial-failure fallback—updating forecasts, hourly trends, **24h peak gusts**, **48h snowfall**, sky cover, and **active weather alerts** from `api.weather.gov`, caching in `localStorage`, and auto-refreshing when older than 30 minutes.
- **Summit Lapse-Rate, Freezing Level & Fog Risk:** Toggle between raw NWS grid elevation and summit-adjusted estimates (~3.5°F drop per 1,000 ft + ridge wind factor) with `GO` / `CAUTION` / `AVOID` scoring, **freezing level (`32°F`) elevation**, and **summit cloud-ceiling / fog risk**.
- **Wind-vs-Aspect Exposure Indicator:** Compares live NWS wind direction against each peak's exposed ridge bearing (`Head-On`, `Crosswind`, `Leeward / Sheltered`, or `360° Exposed`).
- **Interactive Zero-Dependency SVG Peak Map:** Offline-ready NH peak map with `All NH` / `Belknap 12` / `White Mtns` zoom modes, status color-coding, hiked badges, and click-to-select navigation.
- **"Where Should I Hike Today?" Quick Filter Chips:** Stackable one-tap filters (`Sheltered (<25 mph / <40 km/h)`, `Short (≤3h)`, `No Winter Gate`, `Open Views`, and `Clear`) to narrow the peak list by live conditions.
- **Belknap 12 & White Mountains Summit Tracker + Trip Log:** Mark peaks **Hiked** with persisted progress counters (`X / 12 Belknap 12`, `Y / 11 White Mtns`, plus AMC calendar **Winter** Dec 21–Mar 20 count), hike date, traction used (`Bare Boots`, `Microspikes`, `Snowshoes`, `Crampons`), and a 1-line note per summit.
- **Printable 1-Page Trip Sheet + `.ics` & `.gpx` Exports:** Inside the Daylight & Turnaround Planner, print a clean trailhead dashboard sheet (includes `911`, NH Fish & Game 24/7 Dispatch `(603) 271-3361`, and MWObs SMS tip), export an **`.ics`** calendar invite, or download **`.gpx`** waypoints for onX Backcountry, Gaia, or Garmin.
- **JSON Backup & Restore:** Export and import your saved peaks, hiked summits, trip logs, trail notes, and gear checklists as a validated `.json` file from the Hiker Profile modal (works for both signed-in and guest profiles).
- **Seasonal Gate, WMNF Fee & Parking Badges:** Flags winter road gates (Carriage Rd, Jefferson Notch, Auto Rd, Ravine Lodge Rd), WMNF pass requirements, avalanche terrain, and early-filling trailheads.
- **One-Tap "Leave with a Buddy" Trip Plan:** Copies an SMS-ready itinerary (peak, trailhead GPS, Google Maps link, start/turnaround/exit times, sunset, forecast, freezing level, key gear) directly from the Daylight Planner.
- **MWAC, KGYX Radar & MWObs SMS Links:** Direct links to the **Mount Washington Avalanche Center**, **NWS `KGYX` Radar**, and the **MWObs SMS tip** (`Text "weather" or "forecast" to 603-356-2137`).
- **Dynamic Sunrise / Sunset & Best 3-Hour Daylight Window:** Year-round memoized NOAA solar calculation (EST/EDT aware) plus an interactive 24-hour SVG chart.
- **Installable Offline PWA:** Includes [`manifest.json`](./manifest.json), [`sw.js`](./sw.js) (`hike-aid-shell-v12`), and [`icon.svg`](./icon.svg).
- **Offline Gear & Trip Checklist Builder (`gear.html`):** Dedicated Mountain Sunrise companion page with 75 items (58 gear entries incl. worn/spare socks + 17 trip gaps), 6 seasonal presets (`Summer` / `Shoulder` / `Winter` Day & Overnight), mutual-exclusion **Quick Kit Picker**, inline kitchen-scale weight editing with `REVIEW` / `WEIGHED` badges, `Days`/`Nights`/`Water` scaling sliders (+25% winter food boost), **Big 3** & category weight chart, **Prep Mode** (`In Bag`) + `÷2` shared weight splits, Smart NH safety alerts, `lb/oz/g` toggle, collapsible categories, saved custom trips, CSV/JSON export, and auto-preset links from each peak's forecast.
- **Security Hardening:** Strict Content Security Policy (`<meta>` CSP allowing only `api.weather.gov` connections), `strict-origin-when-cross-origin` referrer policy, same-origin HTTP-200 Service Worker caching guards, escaped outputs, and `Object.hasOwn()` / prototype-pollution validation on profiles and JSON backups.
- **onX Backcountry & AllTrails Integration:** Bottom-left floating dock with verified direct onX Backcountry route links, AllTrails links, Belknap Range Trails resources, Google Maps directions, **Copy GPS**, and shareable deep links (e.g. `#mount-lafayette`).
- **Hiker Profile (Local Demo Sign-In), Saved Guides & Trail Notes:** Bookmark favorite peaks, keep personal trip notes, track checked gear, and log hiked summits per profile in browser `localStorage`. *(No passwords stored — wire to Supabase Auth, Firebase Auth, or Auth0 if adding real cross-device accounts.)*
- **°F/mph ↔ °C/km/h** unit switch, **Compare All** side-by-side table, and keyboard shortcuts (**`/`** to search peaks, **`Escape`** to close modals/popover).

## Repo Files
- [`index.html`](./index.html) — Self-contained web app with embedded Dec 27, 2026 NWS snapshot (25 peaks) + live refresh logic
- [`gear.html`](./gear.html) — Offline-ready Gear & Custom Trip Checklist Builder (Mountain Sunrise theme, zero external dependencies)
- [`manifest.json`](./manifest.json) — Web app manifest for mobile installation
- [`sw.js`](./sw.js) — Service Worker caching the app shell for offline trailhead access (`hike-aid-shell-v12`)
- [`icon.svg`](./icon.svg) — Vector app icon & favicon
- [`.nojekyll`](./.nojekyll) — Direct static serving on GitHub Pages
- [`SECURITY.md`](./SECURITY.md) — Security scope and vulnerability reporting instructions
