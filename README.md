# NH Peak Weather Guide

An interactive hiking weather guide tailored for the **Belknap Range (Laconia, NH)** and the **White Mountains, NH**.

## Files
- [`index.html`](./index.html) — Self-contained web app with an embedded **Dec 27, 2026 NWS (`api.weather.gov`)** snapshot for 12 peaks plus a live refresh button (works directly in any modern browser with no API key required).

## Peaks Included
- **Belknap Range & Laconia (6):** Mount Major, Belknap Mountain, Gunstock Mountain, Piper Mountain, Mount Rowe, Laconia (Valley Base)
- **White Mountains (6):** Mount Washington, Mount Lafayette, Mount Adams, Mount Moosilauke, Mount Chocorua, Mount Pierce

## Key Features
- **Hikeability Score & Status (`GO` / `CAUTION` / `AVOID`)** across Today, Tonight, Monday, and Tuesday forecast windows
- **Summit Lapse-Rate Toggle** (~3.5°F drop per 1,000 ft gain over the NWS grid elevation + ridge wind factor)
- **Active NWS Alerts Banner** (Flood Watch for Belknap County & Chocorua through Dec 29, 2026)
- **Live Mount Washington Observatory Summit Observation** card on Mount Washington
- **Interactive 24-Hour SVG Charts** (Temperature & Wind Chill, Wind Speed, Precipitation Chance)
- **Elevation Weather Profile** (Trailhead → Mid-Ridge/Treeline → Summit)
- **Daylight & Turnaround Planner** calibrated to late-December NH sunrise/sunset (7:18 AM – 4:15 PM EST)
- **Dynamic Gear Checklist** with browser `localStorage` persistence
- **Bottom-Left Map Resources Dock:** Verified direct links to **onX Backcountry** NH routes, **AllTrails** (NH hub, direct Mount Adams route, and per-peak search links), and **Belknap Range Trails**
- **Per-Peak Save & Local Hiker Profile (Demo Sign-In):** Bookmark trail guides and keep a separate gear checklist per profile in browser `localStorage` (no passwords stored; connect Supabase Auth, Firebase Auth, or Auth0 when hosting publicly for cross-device multi-user logins)
- **Side-by-Side Comparison Table** across all 12 peaks and `°F / mph` ↔ `°C / km/h` unit switching

## Usage
1. Open `index.html` in Chrome, Safari, or Firefox (desktop or mobile).
2. Click **Refresh Live** to pull the latest forecasts and active alerts straight from `https://api.weather.gov/`.
3. Use the bottom-left **onX & Trail Maps** button to jump to route guides for the active peak, or **Sign In** to create a local browser profile for saving favorites.
4. Optional: host `index.html` via GitHub Pages or Netlify (plus a real auth provider like Supabase/Firebase if sharing multi-user logins).
