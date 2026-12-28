# Security Policy

## Scope & Data Handling
**Hike-Aid** is a static, client-side web app hosted on GitHub Pages with zero external runtime script/stylesheet dependencies:
- No backend server, no user database, and no API keys are stored in this repository.
- Both `index.html` and `gear.html` ship with a strict `<meta>` Content Security Policy (`default-src 'self'`, `script-src 'self' 'unsafe-inline'`, `connect-src 'self' https://api.weather.gov` on `index.html` and `connect-src 'self'` on `gear.html`, `object-src 'none'`). Because the app uses zero-build inline `<script>` / `<style>` blocks for instant offline & `file://` portability, `'unsafe-inline'` is currently permitted; all user-controlled fields are HTML-escaped, sanitized, and prototype-pollution guarded (`Object.hasOwn()` / `BANNED_KEYS`).
- Live weather data is fetched directly from the public National Weather Service API (`https://api.weather.gov/`) with per-request timeouts and retries.
- The hiker profile sign-in is a **local browser demo** stored only in `localStorage`—no passwords are collected or transmitted.
- Uploaded trail photos are restricted to raster MIME types (`image/jpeg`, `image/png`, `image/webp`; SVG and `javascript:` URLs are blocked) and re-encoded via `<canvas>` to compressed JPEG thumbnails inside a capped local storage budget.
- The daily forecast updater workflow (`.github/workflows/update-forecasts.yml`) grants `contents: write` only at the job level (not workflow-wide).

## Reporting a Vulnerability
If you find a security issue (such as XSS, unsafe URL handling, or cache poisoning), please open a private security advisory under the repository's **Security → Advisories** tab on GitHub.
