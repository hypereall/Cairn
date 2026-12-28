#!/usr/bin/env python3
"""Fetch latest NWS (api.weather.gov) forecasts into data/peaks.json & data/peaks.js.

Stdlib-only so it runs cleanly in GitHub Actions or any local Python 3.10+ environment.
Usage:
  python3 scripts/update_forecasts.py
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
PEAKS_JSON = DATA_DIR / "peaks.json"
USER_AGENT = "Hike-Aid/1.0 (https://github.com/hypereall/Hike-Aid)"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sync_data import sync_all  # noqa: E402


def fetch_json(url: str, retries: int = 2, timeout: int = 20) -> dict:
    last_err: Exception | None = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": USER_AGENT,
                    "Accept": "application/geo+json, application/json",
                },
            )
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(1.5 * (attempt + 1))
    assert last_err is not None
    raise last_err


def short_cond(text: str) -> str:
    s = str(text or "")
    s = s.replace("Slight Chance", "Sl. Chc").replace("Chance", "Chc")
    s = s.replace("Mostly", "M.").replace("Partly", "P.")
    s = s.replace("Freezing", "Frzg")
    return s[:22]


def parse_grid_key(grid_str: str | None) -> tuple[str, int, int] | None:
    if not grid_str:
        return None
    m = re.match(r"^([A-Z]{3})\s+(\d+),(\d+)$", str(grid_str).strip())
    if not m:
        return None
    return m.group(1), int(m.group(2)), int(m.group(3))


def update_forecasts() -> int:
    payload = json.loads(PEAKS_JSON.read_text(encoding="utf-8"))
    peaks = payload.get("peaks", [])
    if not peaks:
        print("ERROR: data/peaks.json contains no peaks", file=sys.stderr)
        return 1

    groups: dict[str, dict] = {}
    for p in peaks:
        parsed = parse_grid_key(p.get("grid"))
        key = f"{parsed[0]} {parsed[1]},{parsed[2]}" if parsed else f"pt:{p['lat']},{p['lon']}"
        if key not in groups:
            groups[key] = {"parsed": parsed, "rep": p, "peaks": []}
        groups[key]["peaks"].append(p)

    alerts_map: dict[str, dict] = {}
    updated_grids = 0
    failed_grids = 0
    now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%fZ")

    for key, group in groups.items():
        rep = group["rep"]
        parsed = group["parsed"]
        try:
            if parsed is None:
                pt = fetch_json(f"https://api.weather.gov/points/{rep['lat']},{rep['lon']}")
                pr = pt["properties"]
                wfo, gx, gy = pr["gridId"], int(pr["gridX"]), int(pr["gridY"])
                grid_label = f"{wfo} {gx},{gy}"
            else:
                wfo, gx, gy = parsed
                grid_label = f"{wfo} {gx},{gy}"

            base = f"https://api.weather.gov/gridpoints/{wfo}/{gx},{gy}"
            fc = fetch_json(f"{base}/forecast")
            hr = fetch_json(f"{base}/forecast/hourly")
            gd = fetch_json(base)
            al = fetch_json(f"https://api.weather.gov/alerts/active?point={rep['lat']},{rep['lon']}")

            gp = gd.get("properties") or {}
            gust_vals = [
                v["value"]
                for v in (gp.get("windGust", {}).get("values") or [])[:14]
                if isinstance(v.get("value"), (int, float))
            ]
            gust24 = round(max(gust_vals) * 0.621371) if gust_vals else 0

            snow_vals = [
                (v.get("value") or 0)
                for v in (gp.get("snowfallAmount", {}).get("values") or [])[:10]
                if isinstance(v.get("value"), (int, float)) or v.get("value") is None
            ]
            snow48 = round((sum(snow_vals) / 25.4), 1)

            sky_values = gp.get("skyCover", {}).get("values") or []
            sky_raw = sky_values[0].get("value") if sky_values else None
            elev_raw = (gp.get("elevation") or {}).get("value")
            g_elev = round(elev_raw * 3.28084) if isinstance(elev_raw, (int, float)) else rep.get("gElev", 0)

            features = al.get("features") or []
            for f in features:
                fp = f.get("properties") or {}
                hl = fp.get("headline") or fp.get("event") or "Weather Alert"
                if hl not in alerts_map:
                    desc = re.sub(r"\s+", " ", str(fp.get("description") or "")).strip()[:360]
                    alerts_map[hl] = {
                        "event": fp.get("event") or "Alert",
                        "severity": fp.get("severity") or "Moderate",
                        "headline": hl,
                        "desc": desc,
                    }

            fc_periods = (fc.get("properties") or {}).get("periods") or []
            hr_periods = (hr.get("properties") or {}).get("periods") or []
            if not fc_periods or not hr_periods:
                raise ValueError(f"Empty periods returned for {grid_label}")

            per_list = [
                [
                    x["name"],
                    1 if x.get("isDaytime") else 0,
                    x["temperature"],
                    str(x.get("windSpeed") or "").replace(" mph", ""),
                    x.get("windDirection") or "",
                    (x.get("probabilityOfPrecipitation") or {}).get("value") or 0,
                    x.get("shortForecast") or "",
                    str(x.get("detailedForecast") or "")[:240],
                ]
                for x in fc_periods[:8]
            ]

            hr_list = []
            for h in hr_periods[:24]:
                ws = re.search(r"\d+", str(h.get("windSpeed") or "0"))
                hr_list.append([
                    h["startTime"][11:13],
                    h["temperature"],
                    int(ws.group(0)) if ws else 0,
                    h.get("windDirection") or "",
                    (h.get("probabilityOfPrecipitation") or {}).get("value") or 0,
                    short_cond(h.get("shortForecast") or ""),
                    (h.get("relativeHumidity") or {}).get("value") or 0,
                ])

            upd = (fc.get("properties") or {}).get("updateTime") or (fc.get("properties") or {}).get("updated") or now_iso
            patch = {
                "grid": grid_label,
                "gElev": g_elev or rep.get("gElev", 0),
                "gust24": gust24,
                "snow48": snow48,
                "sky": round(sky_raw) if isinstance(sky_raw, (int, float)) else rep.get("sky", 0),
                "hasAlert": 1 if features else 0,
                "alertHl": (features[0].get("properties") or {}).get("headline", "") if features else "",
                "per": per_list,
                "hr": hr_list,
                "upd": upd,
            }
            for pk in group["peaks"]:
                pk.update(patch)
            updated_grids += 1
            print(f"OK   {grid_label:10s} ({len(group['peaks'])} peak(s), gust24={gust24} mph, snow48={snow48} in)")
        except Exception as exc:  # noqa: BLE001
            failed_grids += 1
            print(f"WARN {key:10s}: {exc}", file=sys.stderr)
        time.sleep(0.25)

    if updated_grids == 0:
        print("ERROR: 0 NWS grids updated; aborting write.", file=sys.stderr)
        return 1

    if failed_grids == 0 or alerts_map:
        payload["alerts"] = list(alerts_map.values())
    payload["fetchedAt"] = now_iso

    PEAKS_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    sync_all()
    print(f"Updated {updated_grids}/{len(groups)} grids ({failed_grids} failed). Synced data/peaks.js.")
    return 0


if __name__ == "__main__":
    raise SystemExit(update_forecasts())
