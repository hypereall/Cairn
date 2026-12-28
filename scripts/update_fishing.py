#!/usr/bin/env python3
"""Stdlib-only USGS stream-gauge updater for Tenkara-Aid (fish.html).

Fetches live discharge (cfs), gage height (ft), and water temperature (F, when
equipped) from the public USGS Instantaneous Values API and updates
data/waters.json + data/waters.js.

Usage:
  python3 scripts/update_fishing.py
"""
from __future__ import annotations

import datetime as dt
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WATERS_JSON = ROOT / "data" / "waters.json"

sys.path.insert(0, str(ROOT / "scripts"))
import sync_data  # noqa: E402

USGS_IV_BASE = "https://waterservices.usgs.gov/nwis/iv/"
USER_AGENT = "Hike-Aid/1.0 (https://hypereall.github.io/Hike-Aid/)"


def fetch_json(url: str, timeout: int = 20) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def c_to_f(c_val: float) -> float:
    return round((c_val * 9.0 / 5.0) + 32.0, 1)


def parse_series_points(values: list[dict], max_points: int = 24) -> list[list]:
    """Return compact [isoHour, value] series sampled cleanly (ignoring USGS -999999 sentinels)."""
    valid = []
    for v in values or []:
        raw = v.get("value")
        ts = v.get("dateTime")
        if raw is None or ts is None:
            continue
        try:
            num = float(raw)
        except (TypeError, ValueError):
            continue
        if num <= -99999:
            continue
        valid.append((ts, num))
    if not valid:
        return []
    # Downsample evenly up to max_points while always keeping the most recent reading
    if len(valid) <= max_points:
        picked = valid
    else:
        step = (len(valid) - 1) / float(max_points - 1)
        picked = [valid[round(i * step)] for i in range(max_points)]
        picked[-1] = valid[-1]
    return [[ts, round(val, 2)] for ts, val in picked]


def compute_trend(series: list[list]) -> str:
    """Compare latest reading vs ~6-12h prior reading to flag rising/falling/steady."""
    if len(series) < 3:
        return "steady"
    latest = series[-1][1]
    prior = series[max(0, len(series) - 7)][1]
    if prior == 0:
        return "steady"
    pct = (latest - prior) / abs(prior)
    if pct >= 0.08:
        return "rising"
    if pct <= -0.08:
        return "falling"
    return "steady"


def update_gauges(data: dict) -> int:
    gauges = data.get("gauges") or []
    site_ids = [g["id"] for g in gauges if isinstance(g.get("id"), str) and g["id"].isdigit()]
    if not site_ids:
        return 0

    url = (
        f"{USGS_IV_BASE}?format=json&sites={','.join(site_ids)}"
        "&parameterCd=00060,00065,00010&period=P2D&siteStatus=active"
    )
    payload = fetch_json(url)
    ts_list = (payload.get("value") or {}).get("timeSeries") or []

    parsed: dict[str, dict] = {sid: {} for sid in site_ids}
    for ts in ts_list:
        src = ts.get("sourceInfo") or {}
        codes = src.get("siteCode") or []
        sid = codes[0].get("value") if codes else None
        if sid not in parsed:
            continue
        var = ((ts.get("variable") or {}).get("variableCode") or [{}])[0].get("value")
        vals_block = (ts.get("values") or [{}])[0].get("value") or []
        pts = parse_series_points(vals_block, max_points=24)
        if not pts:
            continue
        latest_ts, latest_val = pts[-1]
        if var == "00060":  # Discharge, cfs
            parsed[sid]["cfs"] = round(latest_val, 1)
            parsed[sid]["cfsSeries"] = [p[1] for p in pts]
            parsed[sid]["trend"] = compute_trend(pts)
            parsed[sid]["updatedAt"] = latest_ts
        elif var == "00065":  # Gage height, ft
            parsed[sid]["gageFt"] = round(latest_val, 2)
            parsed[sid]["updatedAt"] = parsed[sid].get("updatedAt") or latest_ts
        elif var == "00010":  # Water temperature, deg C
            parsed[sid]["waterTempF"] = c_to_f(latest_val)
            parsed[sid]["updatedAt"] = parsed[sid].get("updatedAt") or latest_ts

    updated = 0
    for g in gauges:
        sid = g.get("id")
        info = parsed.get(sid) or {}
        if info:
            for k in ("cfs", "gageFt", "waterTempF", "trend", "cfsSeries", "updatedAt"):
                if k in info:
                    g[k] = info[k]
            updated += 1
    return updated


def main() -> int:
    if not WATERS_JSON.exists():
        print(f"Missing {WATERS_JSON}", file=sys.stderr)
        return 1
    data = json.loads(WATERS_JSON.read_text(encoding="utf-8"))
    try:
        updated = update_gauges(data)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError) as exc:
        print(f"USGS fetch failed: {exc}", file=sys.stderr)
        return 1

    if updated == 0:
        print("No USGS gauge readings returned; leaving snapshot unchanged.", file=sys.stderr)
        return 0

    data["fetchedAt"] = dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z")
    WATERS_JSON.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    sync_data.sync_all()
    print(f"Updated {updated}/{len(data.get('gauges', []))} USGS gauges at {data['fetchedAt']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
