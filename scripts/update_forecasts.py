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


def parse_iso_duration(dur: str) -> dt.timedelta:
    m = re.match(r"^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$", str(dur or ""))
    if not m:
        return dt.timedelta(hours=1)
    days = int(m.group(1) or 0)
    hours = int(m.group(2) or 0)
    mins = int(m.group(3) or 0)
    secs = int(m.group(4) or 0)
    td = dt.timedelta(days=days, hours=hours, minutes=mins, seconds=secs)
    return td if td.total_seconds() > 0 else dt.timedelta(hours=1)


def parse_valid_interval(valid_time: str) -> tuple[dt.datetime, dt.datetime] | None:
    parts = str(valid_time or "").split("/")
    if len(parts) != 2:
        return None
    try:
        start = dt.datetime.fromisoformat(parts[0].replace("Z", "+00:00"))
        if start.tzinfo is None:
            start = start.replace(tzinfo=dt.timezone.utc)
        end = start + parse_iso_duration(parts[1])
        return start, end
    except ValueError:
        return None


def gust_to_mph(value: float, uom: str) -> float:
    u = str(uom or "").lower()
    if "m_s-1" in u:
        return value * 2.236936
    if "kt" in u or "kn" in u:
        return value * 1.150779
    return value * 0.621371  # default wmoUnit:km_h-1


def snow_to_in(value: float, uom: str) -> float:
    u = str(uom or "").lower()
    if u.endswith(":m"):
        return value * 39.370079
    if u.endswith(":cm"):
        return value / 2.54
    return value / 25.4  # default wmoUnit:mm


def elev_to_ft(value: float, uom: str) -> float:
    u = str(uom or "").lower()
    if "ft" in u:
        return value
    return value * 3.28084  # default wmoUnit:m


def values_in_window(series: dict | None, win_start: dt.datetime, win_end: dt.datetime) -> list[float]:
    if not isinstance(series, dict):
        return []
    out: list[float] = []
    for entry in series.get("values") or []:
        iv = parse_valid_interval(entry.get("validTime", ""))
        if iv is None:
            continue
        s, e = iv
        if e <= win_start or s >= win_end:
            continue
        val = entry.get("value")
        if isinstance(val, (int, float)):
            out.append(float(val))
    return out


def current_series_value(series: dict | None, now_dt: dt.datetime) -> float | None:
    if not isinstance(series, dict):
        return None
    vals = series.get("values") or []
    for entry in vals:
        iv = parse_valid_interval(entry.get("validTime", ""))
        if iv is not None and iv[0] <= now_dt < iv[1]:
            v = entry.get("value")
            return float(v) if isinstance(v, (int, float)) else None
    for entry in vals:
        iv = parse_valid_interval(entry.get("validTime", ""))
        if iv is not None and iv[1] > now_dt:
            v = entry.get("value")
            return float(v) if isinstance(v, (int, float)) else None
    return None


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
    now_dt = dt.datetime.now(dt.timezone.utc)
    now_iso = now_dt.strftime("%Y-%m-%dT%H:%M:%S.%fZ")
    win24 = now_dt + dt.timedelta(hours=24)
    win48 = now_dt + dt.timedelta(hours=48)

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
            gust_series = gp.get("windGust") or {}
            gust_vals = values_in_window(gust_series, now_dt, win24)
            gust24 = round(gust_to_mph(max(gust_vals), gust_series.get("uom", ""))) if gust_vals else 0

            snow_series = gp.get("snowfallAmount") or {}
            snow_vals = values_in_window(snow_series, now_dt, win48)
            snow48 = round(snow_to_in(sum(snow_vals), snow_series.get("uom", "")), 1) if snow_vals else 0.0

            sky_raw = current_series_value(gp.get("skyCover"), now_dt)
            elev_obj = gp.get("elevation") or {}
            elev_raw = elev_obj.get("value")
            g_elev = round(elev_to_ft(elev_raw, elev_obj.get("unitCode", ""))) if isinstance(elev_raw, (int, float)) else rep.get("gElev", 0)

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
                rh_val = (h.get("relativeHumidity") or {}).get("value")
                hr_list.append([
                    h["startTime"][11:13],
                    h["temperature"],
                    int(ws.group(0)) if ws else 0,
                    h.get("windDirection") or "",
                    (h.get("probabilityOfPrecipitation") or {}).get("value") or 0,
                    short_cond(h.get("shortForecast") or ""),
                    round(rh_val) if isinstance(rh_val, (int, float)) else None,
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
