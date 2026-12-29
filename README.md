# Cairn

**Outdoor weather, pack builder & Tenkara fishing companion for New Hampshire's Belknap Range & White Mountains.**

| App | Live Link | Purpose |
| :--- | :--- | :--- |
| **Cairn** | **[hypereall.github.io/Cairn/](https://hypereall.github.io/Cairn/)** | Summit-adjusted hiking weather, wind compass, elevation profiles, daylight planner & trip logs (`index.html`) |
| **Cairn Kit** | **[hypereall.github.io/Cairn/gear.html](https://hypereall.github.io/Cairn/gear.html)** | Offline gear & pack checklist builder with 76 items, 6 seasonal presets, Big 3 breakdown & weather alerts (`gear.html`) |
| **Cairn Riffle** | **[hypereall.github.io/Cairn/fish.html](https://hypereall.github.io/Cairn/fish.html)** | Tenkara fishing guide with 38 NH waters, live USGS gauges, 6 dams, hatch matcher & private catch log (`fish.html`) |

*(Previously named **Hike-Aid** / **Tenkara-Aid**. Internal `localStorage` keys were preserved and all JSON backup importers still accept legacy backup files.)*

---

## Cairn — Peak Weather ([`index.html`](./index.html))
- **Peaks Included (25):**
  - **Belknap Range 12 & Laconia (14):** Belknap Mountain, Gunstock Mountain, Piper Mountain, Mount Klem, Mount Mack, West Quarry Mountain, Straightback Mountain, Mount Rand, Mount Major, Mount Rowe, Mount Anna, Whiteface Mountain (Belknap), Lockes Hill, Laconia (Valley Base)
  - **White Mountains (11):** Mount Washington, Mount Adams, Mount Jefferson, Mount Lafayette, Mount Moosilauke, Mount Pierce, Mount Chocorua, Mount Willard, Flat Mountain Pond, Slippery Brook, Sandwich Mountain (Drakes Brook)
- **Live Parallel NWS Refresh + Daily Snapshot:** Fetches unique `api.weather.gov` grid cells in parallel batches with retry, `localStorage` caching, and a daily GitHub Action ([`update-forecasts.yml`](./.github/workflows/update-forecasts.yml), `11:00 UTC`) keeping [`data/peaks.json`](./data/peaks.json) / [`data/peaks.js`](./data/peaks.js) fresh.
- **Dynamic Header Art & Mini Visuals:** Layered White Mountains sunrise/snow-cap/spruce header SVG with live weather-mood sky layers (`clear`, `overcast`, `rain`, `snow`, `wind`), a **`50×50` wind-direction compass SVG**, an **`84px` elevation profile SVG** (Base / Treeline or Mid-Ridge / Summit temps), and an interactive 24-hour SVG forecast chart.
- **Summit Lapse-Rate, Exposure & Safety:** Summit-adjusted temp/wind-chill (`~3.5°F / 1,000 ft`), `GO` / `CAUTION` / `AVOID` scoring, freezing level (`32°F`), cloud-ceiling/fog risk, wind-vs-aspect exposure, active NWS alert banner, **Road Gates & Stream Gauges** status card, and direct links to **WMNF Alerts**, **MWAC**, **KGYX Radar**, **MWObs SMS** (`603-356-2137`), **onX Backcountry**, and **AllTrails**.
- **Planning & Trip Logs:** Sub-region & condition filters, interactive SVG peak map, custom waypoints (`+ Add Spot`), Belknap 12 / White Mtns summit tracker (incl. AMC Winter Dec 21–Mar 20 count) with **Trip Stats**, party/shared-gear coordination, compressed local trail photo log, NOAA sunrise/sunset turnaround planner, printable 1-page trailhead sheet, SMS buddy itinerary (`CAIRN TRIP PLAN`), `.ics` / `.gpx` exports, deep links into **Cairn Riffle** (`fish.html#<water>`) & **Cairn Kit** (`gear.html`), `°F/mph ↔ °C/km/h` toggle, **Compare All**, and shortcuts (`/`, `?`, `m`, `c`, `t`, `Esc`).

---

## Cairn Riffle — Tenkara Fishing ([`fish.html`](./fish.html))
- **Waters Included (38):**
  - **Belknap / Laconia (14):** Poorfarm Brook, Gunstock River, Tioga River, Durkee Brook, Jewett Brook, Black Brook, Badger Brook, Chapman Brook, Durgin Brook, West Alton Brook, Winnipesaukee River, Saltmarsh Pond, Lily Pond, Shannon Brook (Brook Walk)
  - **Sandwich Range & Kanc (14):** Flat Mountain Pond, Pond Brook, Drakes Brook, Smarts Brook, Bearcamp River, Cold River, Swift River, Hobbs Brook, Champney Brook, Rob Brook, Stony Brook (Albany), Deer Brook, Mad River, Beebe River
  - **Jackson / Saco Valley (10):** Slippery Brook, Saco River, Ellis River, Rocky Branch, Wildcat Brook, East Branch Saco River, Albany Brook, Bartlett Brook, Razor Brook, Stony Brook (Bartlett)
- **Live USGS Stream Gauges (8) + Twice-Daily Snapshot:** Tracks discharge (`cfs`), gage height (`ft`), water temp (`°F`, when reported), flow trend (`rising` / `falling` / `steady`), and **24-point sparkline SVGs** via [`scripts/update_fishing.py`](./scripts/update_fishing.py) and [`.github/workflows/update-fishing.yml`](./.github/workflows/update-fishing.yml) (`11:30 & 21:30 UTC`):
  - Winnipesaukee River at Tilton (`01081000`), Bearcamp River at South Tamworth (`01064801`), Swift River below Hobbs Br (`01064485`), East Branch Pemigewasset at Lincoln (`01074520`), Pemigewasset River at Plymouth (`01076500`), Baker River near Rumney (`01076000`), Ellis River near Jackson (`01064300`), Saco River near Conway (`01064500`). *(Smaller mountain gauges may report no data during late-December ice conditions.)*
- **Local Dams & Tailwaters (6):** Lakeport Dam, Avery Dam, Tioga River Dam, Sargent Lake Dam, Franklin Falls Dam (USACE), and Ayers Island Dam.
- **Angler Visuals & Decision Tools:** Crisp river/pine/cast-arc/trout-ring hero SVG with live weather-mood sky layers, **offline SVG Stream & GPX Map** (`All NH` / `Belknap` / `Sandwich` / `Saco`, flow & thermal color-coding, tap-to-select), **trout thermal alerts** (`≥65°F` caution / `≥68°F` stop), NWS zone castability & wind compass, NOAA dawn/dusk bite windows, seasonal **NH hatch & kebari matcher**, **`What Worked Here`** fly pattern strip matched to your own logged catches, `Cairn Combo` filter linking waters to paired hikes, and direct links to **TroutRoutes**, **onX Maps**, **NH F&G Stocking Report**, water-access maps, and regulations *(no scraping of paid logins)*.
- **Zero-Database Private Catch Log, Bank-Side Quick Log & `.gpx` Import:** Includes a 2-tap **⚡ Quick Log** (count stepper + remembers last species/fly/temp) alongside the full log (species, count, length, fly/kebari, water temp, feels-like weather, flow snapshot, notes, and optional compressed JPEG photos) privately in browser `localStorage`. Includes an unbacked-catches reminder badge, **Full Cairn Backup** (one-button suite export across Cairn + Kit + Riffle), single-app **Backup/Restore (`.json`)**, **Export CSV**, and local-only **`.gpx` waypoint import**. *(Clearing browser site data wipes `localStorage` — back up after trips.)*

---

## Cairn Kit — Gear & Pack Builder ([`gear.html`](./gear.html))
- **75-Item Catalog & 6 Seasonal Presets:** Backed by [`data/gear.json`](./data/gear.json) / [`data/gear.js`](./data/gear.js) with mutual-exclusion **Quick Kit Picker**, inline kitchen-scale weight editing (`REVIEW` / `WEIGHED` badges), autosaved draft (`hike_aid_gear_draft_v1`), `Days` / `Nights` / `Water` sliders (+25% winter food boost), **Big 3** & category weight chart, **Prep Mode** (`In Bag`), `÷2` shared weight splits, `lb/oz/g` toggle, saved custom trips, and CSV / JSON backup & restore.
- **Smart Context Handoff:** Launching from any peak in **Cairn** opens a **Weather Context Banner** (metric/imperial aware) with forecast-driven safety alerts; launching from **Cairn Riffle** (`?from=fish`) adds a direct **`← Cairn Riffle`** return button.
- **Cohesive Styling:** Matching stacked-stone **Cairn** + granite ridge header SVG and `Aa` accessibility settings synced across all three apps.

---

## PWA, Privacy & Security
- **Installable Offline PWA:** [`manifest.json`](./manifest.json) (shortcuts: `Cairn`, `Kit`, `Riffle`), [`sw.js`](./sw.js) (`cairn-shell-v26`, network-first for `data/peaks.*`, `data/gear.*`, and `data/waters.*` snapshots, offline fallback), self-hosted [`styles.css`](./styles.css) (zero external runtime CDNs), and custom Cairn / Riffle sunset icons (`favicon.ico`, `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png`, plus `riffle-favicon.ico` & `riffle-icon.*`).
- **Strict Client-Side Security:** Content Security Policy (`connect-src 'self' https://api.weather.gov` on `index.html`, `'self'` on `gear.html`, `'self' https://api.weather.gov https://waterservices.usgs.gov` on `fish.html`), `strict-origin-when-cross-origin` referrer policy, same-origin HTTP-200 Service Worker cache guards, escaped outputs, CSV formula-injection guard, raster-only photo checks (SVG rejected), job-scoped GitHub Actions `contents: write` permissions, and `Object.hasOwn()` / prototype-pollution checks on backups (accepting **Full Cairn Suite** `cairn-suite`, single-app `Cairn` / `cairn-kit` / `cairn-riffle`, and legacy `Hike-Aid` / `hike-aid-gear` / `tenkara-aid` files). See [`SECURITY.md`](./SECURITY.md).
- **Accessibility:** High-contrast mode, text size scaler (`Normal` / `Large` / `XL`), reduced-motion toggle, and screen-reader announcements synced across all three pages.

---

## Local Dev & Data Sync
```bash
# Serve locally (required for Service Worker & live NWS/USGS refreshes)
python3 -m http.server 8000

# Rebuild file://-safe data/*.js wrappers after editing data/*.json
python3 scripts/sync_data.py

# Refresh NWS peak forecasts into data/peaks.json & data/peaks.js
python3 scripts/update_forecasts.py

# Refresh USGS river flows & water temps into data/waters.json & data/waters.js
python3 scripts/update_fishing.py
```

## Repo Files
- [`index.html`](./index.html) — **Cairn** weather app UI & live NWS refresh
- [`gear.html`](./gear.html) — **Cairn Kit** offline Pack Builder
- [`fish.html`](./fish.html) — **Cairn Riffle** Tenkara companion (38 waters, USGS gauges, dams & catch log)
- [`styles.css`](./styles.css) — Self-hosted offline stylesheet shared by `index.html` and `fish.html`
- [`data/peaks.json`](./data/peaks.json) & [`data/peaks.js`](./data/peaks.js) — 25 NH peaks & NWS forecast snapshot
- [`data/gear.json`](./data/gear.json) & [`data/gear.js`](./data/gear.js) — 75 gear items, swap groups & presets
- [`data/waters.json`](./data/waters.json) & [`data/waters.js`](./data/waters.js) — 38 NH waters, 8 USGS gauges, 6 dams, hatches & official links
- [`scripts/sync_data.py`](./scripts/sync_data.py) — Generates `file://`-safe `data/*.js` wrappers from `data/*.json`
- [`scripts/update_forecasts.py`](./scripts/update_forecasts.py) — Stdlib-only NWS updater
- [`scripts/update_fishing.py`](./scripts/update_fishing.py) — Stdlib-only USGS Instantaneous Values updater
- [`.github/workflows/update-forecasts.yml`](./.github/workflows/update-forecasts.yml) — Daily NWS snapshot workflow (`11:00 UTC`)
- [`.github/workflows/update-fishing.yml`](./.github/workflows/update-fishing.yml) — Twice-daily USGS snapshot workflow (`11:30 & 21:30 UTC`)
- [`manifest.json`](./manifest.json), [`sw.js`](./sw.js), `icon*.svg`/`png`, `apple-touch-icon-180.png`, [`.nojekyll`](./.nojekyll), [`SECURITY.md`](./SECURITY.md) — PWA, icons, Pages & security files
