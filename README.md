# Cairn — NH Peak Weather Guide

Live site: **[https://hypereall.github.io/Cairn/](https://hypereall.github.io/Cairn/)**

An installable, offline-capable hiking weather, gear & Tenkara companion tailored for the **Belknap Range 12 (Laconia, NH)** and the **White Mountains, NH** using live National Weather Service (`api.weather.gov`) forecasts and USGS stream gauges.

## Peaks Included (25)
- **Belknap Range 12 & Laconia (14):**
  - *Official Belknap 12:* Belknap Mountain, Gunstock Mountain, Piper Mountain, Mount Klem, Mount Mack, West Quarry Mountain, Straightback Mountain, Mount Rand, Mount Major, Mount Rowe, Mount Anna, Whiteface Mountain (Belknap)
  - *Area Extras:* Lockes Hill, Laconia (Valley Base)
- **White Mountains (11):** Mount Washington, Mount Adams, Mount Jefferson, Mount Lafayette, Mount Moosilauke, Mount Pierce, Mount Chocorua, Mount Willard, Flat Mountain Pond, Slippery Brook, Sandwich Mountain (Drakes Brook)

## Features
- **Live Parallel NWS Refresh + Daily GitHub Action Snapshot:** Fetches all unique NWS grid cells directly in parallel batches with automatic retry and partial-failure fallback, caching in `localStorage` and auto-refreshing when older than 30 minutes. A scheduled daily GitHub Action ([`update-forecasts.yml`](./.github/workflows/update-forecasts.yml)) runs [`scripts/update_forecasts.py`](./scripts/update_forecasts.py) at `11:00 UTC` to keep the baseline [`data/peaks.json`](./data/peaks.json) & [`data/peaks.js`](./data/peaks.js) snapshots fresh.
- **Summit Lapse-Rate, Freezing Level & Fog Risk:** Toggle between raw NWS grid elevation and summit-adjusted estimates (~3.5°F drop per 1,000 ft + ridge wind factor) with `GO` / `CAUTION` / `AVOID` scoring, **freezing level (`32°F`) elevation**, and **summit cloud-ceiling / fog risk**.
- **Wind-vs-Aspect Exposure Indicator:** Compares live NWS wind direction against each peak's exposed ridge bearing (`Head-On`, `Crosswind`, `Leeward / Sheltered`, or `360° Exposed`).
- **Interactive Zero-Dependency SVG Peak Map:** Offline-ready NH peak map with `All NH` / `Belknap 12` / `White Mtns` zoom modes (auto-expanding for custom waypoints), status color-coding, hiked badges, and click-to-select navigation.
- **Sub-Regional Filter Pills & Quick Condition Chips:** Filter by sub-region (`Belknap 12`, `Lakes / Town`, `Presidentials`, `Franconia`, `Sandwich Range`, `Baldfaces / East`, `Other Whites`) alongside stackable condition chips (`Sheltered`, `Short`, `No Winter Gate`, `Open Views`, `Clear`).
- **Custom Waypoints (`+ Add Spot`):** Add your own NH peaks, trailheads, or ponds with local persistence (`hike_aid_custom_peaks_v1`), automatic NWS lookup when online, offline fallback, delete controls, and full JSON Backup/Restore support.
- **Road Gates, Stream Gauges & Trailhead Status Card:** Direct verified links to **WMNF Alerts & Forest Roads**, **USGS Pemigewasset River (`01076500`)**, **USGS Saco River (`01064500`)**, **MWAC**, and **NH HikeSafe**, plus clickable jump chips for gated, seasonal-road, and stream-crossing peaks.
- **Water, Filter & Fishing Notes:** Per-peak filtration recommendations (`Sawyer OK`, `GRAYL Recommended`, `Carry Only (Winter)`), winter freeze alerts when summit temps drop to ≤32°F, and tenkara / brook trout notes where applicable.
- **Belknap 12 & White Mountains Summit Tracker + Trip History Stats:** Mark peaks **Hiked** with persisted progress counters (`X / 12 Belknap 12`, `Y / 11 White Mtns`, plus AMC calendar **Winter** Dec 21–Mar 20 count), hike date, traction used (`Bare Boots`, `Microspikes`, `Snowshoes`, `Crampons`), and a 1-line note per summit. Open **Trip Stats** (`t`) for live miles, elevation gain, hours, season/traction/sub-area breakdowns, and photo counts computed strictly from your real logged hikes.
- **Group / Party Coordination & Shared Gear:** Add real hiking partners (name, role, shared gear carried) inside any peak view — automatically synced to the **Leave with a Buddy** SMS trip plan, `.ics` calendar export, printable trailhead sheet, and JSON backup/restore.
- **Local Trail Photo Log:** Save auto-compressed JPEG thumbnails (≤480 px, ≤2.5 MB soft cap, SVG blocked) with captions and lightbox preview per peak, backed up via JSON export.
- **Accessibility & Keyboard Shortcuts (`Aa` / `?`):** High-contrast mode, text size scaler (`Normal` / `Large` / `XL`), reduced-motion toggle (all synced across `index.html` and `gear.html`), screen-reader live announcements, and keyboard shortcuts (`/`, `?`, `m`, `c`, `t`, `Esc`).
- **Printable 1-Page Trip Sheet + `.ics` & `.gpx` Exports:** Inside the Daylight & Turnaround Planner, print a clean trailhead dashboard sheet (includes `911`, NH Fish & Game 24/7 Dispatch `(603) 271-3361`, and MWObs SMS tip), export an **`.ics`** calendar invite, or download **`.gpx`** waypoints for onX Backcountry, Gaia, or Garmin.
- **JSON Backup & Restore:** Export and import your saved peaks, hiked summits, trip logs, trail notes, gear checklists, custom spots, party members, and trail photos as a validated `.json` file from the Hiker Profile modal (works for both signed-in and guest profiles).
- **One-Tap "Leave with a Buddy" Trip Plan:** Copies an SMS-ready itinerary (peak, trailhead GPS, Google Maps link, start/turnaround/exit times, sunset, forecast, freezing level, water/filter & fishing note, party members, key gear) directly from the Daylight Planner.
- **MWAC, KGYX Radar & MWObs SMS Links:** Direct links to the **Mount Washington Avalanche Center**, **NWS `KGYX` Radar**, and the **MWObs SMS tip** (`Text "weather" or "forecast" to 603-356-2137`).
- **Dynamic Sunrise / Sunset & Best 3-Hour Daylight Window:** Year-round memoized NOAA solar calculation (EST/EDT aware) plus an interactive 24-hour SVG chart.
- **Installable Offline PWA:** Includes [`manifest.json`](./manifest.json), [`sw.js`](./sw.js) (`cairn-shell-v19`, canonical-path caching with `ignoreSearch`, network-first for daily `data/peaks.*` and `data/waters.*` updates, offline fallback), self-hosted [`styles.css`](./styles.css) (zero external CDN dependency), [`icon.svg`](./icon.svg), and raster PNG icons (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png`).
- **Cairn Riffle — Tenkara Companion (`fish.html`):** Companion page styled in the same Mountain Sunrise palette with 36 NH waters across Belknap/Laconia, Sandwich Range/Kanc, and Jackson/Saco Valley, 8 USGS stream gauges (twice-daily snapshot via [`scripts/update_fishing.py`](./scripts/update_fishing.py) + live client refresh), 24-point flow sparklines, trout thermal alerts (`≥65°F` caution / `≥68°F` avoid), castability & wind compass visuals, NOAA dawn/dusk bite windows, NH hatch/kebari matcher, local dams card, TroutRoutes/onX/NH F&G links, and a **zero-database private `localStorage` catch log** (with optional compressed JPEG photos, backup reminder badge, `.json` backup/restore, `.csv` export, and local `.gpx` waypoint import).
- **Dynamic Header Visuals & Mini Graphics:** Layered White Mountains ridgeline SVG on `index.html` and river/pine/ripple SVG on `fish.html`, tinted dynamically by live weather mood (`clear`, `overcast`, `rain`, `snow`, `wind`), plus compact **wind-direction compass** and **elevation profile** SVGs inside peak detail views.
- **Cairn Kit — Gear & Pack Builder (`gear.html`):** Dedicated companion page backed by [`data/gear.json`](./data/gear.json) / [`data/gear.js`](./data/gear.js) with 75 items (58 gear entries incl. worn/spare socks + 17 trip gaps), 6 seasonal presets, mutual-exclusion **Quick Kit Picker**, inline kitchen-scale weight editing with `REVIEW` / `WEIGHED` badges, autosaved active draft (`hike_aid_gear_draft_v1`), `Days`/`Nights`/`Water` scaling sliders (+25% winter food boost), **Big 3** (incl. closed-cell foam pad) & category weight chart, **Prep Mode** (`In Bag`) + `÷2` shared weight splits, **Weather Context Banner** (metric/imperial aware) & dynamic forecast-driven safety alerts when opened from any peak, verified **NH HikeSafe** link, `lb/oz/g` toggle, `Aa` accessibility popover synced with `index.html`, collapsible categories, saved custom trips, and CSV (with totals rows) / JSON export with strict import validation (accepts both `Cairn` and legacy `Hike-Aid` backups).
- **Security Hardening:** Strict Content Security Policy (`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.weather.gov` on `index.html`, `connect-src 'self'` on `gear.html`; zero external runtime CDNs), `strict-origin-when-cross-origin` referrer policy, same-origin HTTP-200 Service Worker caching guards, escaped outputs, CSV formula-injection guard, raster-only photo validation (SVG rejected), job-scoped GitHub Actions write permissions, and `Object.hasOwn()` / prototype-pollution validation on profiles, custom spots, party members, photos, and JSON backups. *(Inline `'unsafe-inline'` is retained for zero-build `file://` portability; see [`SECURITY.md`](./SECURITY.md).)*
- **onX Backcountry & AllTrails Integration:** Bottom-left floating dock with verified direct onX Backcountry route links, AllTrails links, Belknap Range Trails resources, Google Maps directions, **Copy GPS**, and shareable deep links (e.g. `#mount-lafayette`).
- **Hiker Profile (Local Demo Sign-In), Saved Guides & Trail Notes:** Bookmark favorite peaks, keep personal trip notes, track checked gear, and log hiked summits, custom spots, party members, and photos **per profile** in browser `localStorage`. *(No passwords stored — wire to Supabase Auth, Firebase Auth, or Auth0 if adding real cross-device accounts.)*
- **°F/mph ↔ °C/km/h** unit switch, **Compare All** side-by-side table, **SMS** trip-plan handoff, and keyboard shortcuts (**`/`**, **`?`**, **`m`**, **`c`**, **`t`**, **`Escape`**).

## Local Dev & Data Sync
```bash
# Serve locally (required for Service Worker & live NWS/USGS testing)
python3 -m http.server 8000

# Rebuild file://-safe data/*.js wrappers after editing data/*.json
python3 scripts/sync_data.py

# Refresh NWS forecasts into data/peaks.json & data/peaks.js
python3 scripts/update_forecasts.py

# Refresh USGS river flows & water temps into data/waters.json & data/waters.js
python3 scripts/update_fishing.py
```

## Repo Files
- [`index.html`](./index.html) — **Cairn** weather app UI & live refresh logic (loads `./styles.css` & `./data/peaks.js` so offline `file://` works with zero CORS issues)
- [`gear.html`](./gear.html) — **Cairn Kit** offline-ready Pack Builder (loads `./data/gear.js`)
- [`fish.html`](./fish.html) — **Cairn Riffle** Tenkara companion (36 NH waters, live USGS gauges, dams, hatches & private `localStorage` catch log)
- [`styles.css`](./styles.css) — Self-hosted compiled utility stylesheet shared by `index.html` and `fish.html` (100% offline, zero CDN dependency)
- [`data/peaks.json`](./data/peaks.json) & [`data/peaks.js`](./data/peaks.js) — Canonical peak catalog, `subRegion`, `waterFilter`, `waterNote`, `fishing` & NWS forecast snapshot (25 peaks)
- [`data/gear.json`](./data/gear.json) & [`data/gear.js`](./data/gear.js) — Canonical gear catalog (75 items), swap groups & seasonal presets
- [`data/waters.json`](./data/waters.json) & [`data/waters.js`](./data/waters.js) — Canonical NH fishing catalog (36 waters), 8 USGS gauges, 6 dams, seasonal hatches & official links
- [`scripts/sync_data.py`](./scripts/sync_data.py) — Generates `file://`-safe `data/*.js` wrappers from `data/*.json`
- [`scripts/update_forecasts.py`](./scripts/update_forecasts.py) — Stdlib-only NWS updater fetching unique grid cells with unit-safe parsing into `data/peaks.json` & `data/peaks.js`
- [`scripts/update_fishing.py`](./scripts/update_fishing.py) — Stdlib-only USGS Instantaneous Values updater (flow cfs, stage ft, water temp °F, 24-pt sparklines & trend)
- [`.github/workflows/update-forecasts.yml`](./.github/workflows/update-forecasts.yml) — Daily scheduled GitHub Action (`11:00 UTC` + manual dispatch, job-scoped `contents: write`)
- [`.github/workflows/update-fishing.yml`](./.github/workflows/update-fishing.yml) — Twice-daily scheduled GitHub Action (`11:30 & 21:30 UTC` + manual dispatch, job-scoped `contents: write`)
- [`manifest.json`](./manifest.json) — Web app manifest with split `any` & `maskable` SVG/PNG icons and shortcuts for Cairn, Kit & Riffle
- [`sw.js`](./sw.js) — Service Worker caching the app shell & data for offline trailhead access (`cairn-shell-v19`)
- [`icon.svg`](./icon.svg), [`icon-192.png`](./icon-192.png), [`icon-512.png`](./icon-512.png), [`icon-maskable-512.png`](./icon-maskable-512.png), [`apple-touch-icon-180.png`](./apple-touch-icon-180.png) — Vector & raster app icons
- [`.nojekyll`](./.nojekyll) — Direct static serving on GitHub Pages
- [`SECURITY.md`](./SECURITY.md) — Security scope and vulnerability reporting instructions
