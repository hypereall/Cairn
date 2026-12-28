# Security Policy

## Scope & Data Handling
**Hike-Aid** is a static, client-side web app hosted on GitHub Pages:
- No backend server, no user database, and no API keys are stored in this repository.
- Live weather data is fetched directly from the public National Weather Service API (`https://api.weather.gov/`).
- The hiker profile sign-in is a **local browser demo** stored only in `localStorage`—no passwords are collected or transmitted.

## Reporting a Vulnerability
If you find a security issue (such as XSS, unsafe URL handling, or cache poisoning), please open a private security advisory under the repository's **Security → Advisories** tab on GitHub.
