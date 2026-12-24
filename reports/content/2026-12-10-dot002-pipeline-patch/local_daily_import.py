#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Local Apify import for MonPlanRetraite.

This file is kept for backward compatibility. The active automation should call
local_weekly_import.py / run_weekly_pipeline_local.ps1 so capture happens weekly.

Replaces the Claude Cowork import task with a deterministic local Apify
pipeline:
1. Discover latest long videos with grow_media/youtube-channel-video-scraper.
2. Filter to the last N days.
3. Transcribe only those URLs with leandrocb88/youtube-video-transcript-scraper.
4. Write raw transcript files and a persistent JSON log.
"""

import argparse
import json
import os
import sys
import time
import re
from urllib.parse import urlparse, parse_qs
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests
from dotenv import load_dotenv

import apify_import as legacy

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

BASE = Path(__file__).resolve().parent
RAW_DIR = BASE / "raw_transcripts"
IMPORT_LOGS = BASE / "import_logs"
APIFY_BASE = "https://api.apify.com/v2"
DISCOVERY_ACTOR = "grow_media/youtube-channel-video-scraper"
TRANSCRIPT_ACTOR = "leandrocb88/youtube-video-transcript-scraper"


def actor_ref(actor_name: str) -> str:
    return actor_name.replace("/", "~")


def token() -> str:
    load_dotenv(BASE / ".env")
    value = os.environ.get("APIFY_TOKEN", "").strip()
    if not value:
        raise RuntimeError("APIFY_TOKEN missing in .env or environment")
    return value


def apify_headers() -> dict:
    return {"Authorization": f"Bearer {token()}"}


def call_actor(actor_name: str, payload: dict, timeout_s: int = 3600) -> tuple[str, str, list[dict]]:
    headers = apify_headers()
    run_resp = requests.post(
        f"{APIFY_BASE}/acts/{actor_ref(actor_name)}/runs",
        headers=headers,
        json=payload,
        timeout=60,
    )
    run_resp.raise_for_status()
    data = run_resp.json()["data"]
    run_id = data["id"]
    dataset_id = data["defaultDatasetId"]

    print(f"Apify run started: {actor_name} ({run_id})")
    elapsed = 0
    while elapsed < timeout_s:
        time.sleep(10)
        elapsed += 10
        status_resp = requests.get(
            f"{APIFY_BASE}/actor-runs/{run_id}",
            headers=headers,
            timeout=30,
        )
        status_resp.raise_for_status()
        status = status_resp.json()["data"]["status"]
        print(f"  status={status} elapsed={elapsed}s")
        if status in {"SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"}:
            break

    if status != "SUCCEEDED":
        raise RuntimeError(f"{actor_name} ended with status {status}")

    items_resp = requests.get(
        f"{APIFY_BASE}/datasets/{dataset_id}/items?clean=true&format=json",
        headers=headers,
        timeout=120,
    )
    items_resp.raise_for_status()
    return run_id, dataset_id, items_resp.json()


def parse_item_date(item: dict) -> str:
    for field in ("date", "publishedAt", "publishDate"):
        value = legacy.parse_date(item.get(field) or "")
        try:
            return datetime.strptime(value, "%Y-%m-%d").date().isoformat()
        except ValueError:
            pass
    return "0000-00-00"


def item_url(item: dict) -> str:
    return item.get("url") or item.get("videoUrl") or item.get("videoURL") or ""


def item_video_id(item: dict) -> str:
    url = urlparse(item_url(item))
    if url.scheme not in {"https", "http"}:
        return ""
    if url.hostname in {"www.youtube.com", "youtube.com", "m.youtube.com"} and url.path == "/watch":
        video_id = parse_qs(url.query).get("v", [""])[0]
    elif url.hostname == "youtu.be":
        video_id = url.path.strip("/")
    else:
        return ""
    supplied = item.get("videoId") or item.get("id")
    return video_id if re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id) and (not supplied or supplied == video_id) else ""


def classify_discovery(items: list[dict], days: int, today=None):
    today = today or datetime.now().date()
    cutoff = today - timedelta(days=days)
    selected, rejected, unknown_dates = {}, [], []
    for item in items:
        ident = item_video_id(item)
        if item.get("error") or not ident or item.get("type") not in (None, "", "video"):
            rejected.append({"url": item_url(item), "reason": item.get("error") or "not_a_valid_video"})
            continue
        date_text = parse_item_date(item)
        if date_text == "0000-00-00":
            unknown_dates.append(ident)
        elif datetime.strptime(date_text, "%Y-%m-%d").date() < cutoff:
            continue
        elif datetime.strptime(date_text, "%Y-%m-%d").date() > today:
            rejected.append({"url": item_url(item), "reason": "future_date"})
            continue
        # Prefer a duplicate carrying valid metadata, never discard a real video solely for a missing date.
        if ident not in selected or parse_item_date(selected[ident]) == "0000-00-00":
            selected[ident] = item
    return selected, rejected, sorted(set(unknown_dates))


def reconcile_returns(items, selected):
    qualified, issues, date_recovered = {}, [], []
    for item in items:
        ident = item_video_id(item)
        if not ident or ident not in selected or item.get("error") or ident in qualified:
            issues.append({"url": item_url(item), "reason": "unexpected_invalid_or_duplicate_return", "error": item.get("error")})
            continue
        item = dict(item)
        original, discovery = parse_item_date(item), parse_item_date(selected[ident])
        if original == "0000-00-00" and discovery != "0000-00-00":
            item["date"] = discovery
            date_recovered.append({"id": ident, "date": discovery, "source": "discovery"})
        elif original == "0000-00-00":
            issues.append({"id": ident, "reason": "unresolved_publication_date"})
        elif discovery != "0000-00-00" and original != discovery:
            issues.append({"id": ident, "reason": "date_conflict", "transcript_date": original, "discovery_date": discovery})
        if parse_item_date(item) != "0000-00-00":
            item["date"] = parse_item_date(item)
        qualified[ident] = item
    missing = sorted(set(selected) - set(qualified))
    return list(qualified.values()), issues, date_recovered, missing


def write_log(data: dict) -> Path:
    IMPORT_LOGS.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y-%m-%d-%H%M%S")
    path = IMPORT_LOGS / f"import-{ts}.json"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def save_transcripts(items: list[dict]) -> tuple[int, int, int, list[dict], list[dict]]:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    already = legacy.existing_filenames()
    created = 0
    skipped = 0
    empty = 0
    errors = []
    videos_added = []

    for idx, item in enumerate(items, 1):
        try:
            date = parse_item_date(item)
            channel = legacy.sanitize_filename(
                item.get("channel") or item.get("channelName") or item.get("channelUsername") or "Inconnu"
            )
            title_raw = item.get("title", "Sans titre")
            fname = legacy.build_filename(date, channel, title_raw)

            if fname in already:
                skipped += 1
                print(f"[{idx}/{len(items)}] skip existing: {fname}")
                continue

            transcript = legacy.extract_transcript_text(item)
            if not transcript.strip():
                empty += 1
                errors.append({"file": fname, "reason": "empty transcript"})
                print(f"[{idx}/{len(items)}] empty: {fname}")
                continue

            out = RAW_DIR / fname
            out.write_text(legacy.build_file_content(item, transcript), encoding="utf-8")
            already.add(fname)
            created += 1
            videos_added.append({
                "filename": fname,
                "channel": item.get("channel") or item.get("channelName") or item.get("channelUsername") or "",
                "date": date,
                "title": title_raw,
                "url": item_url(item),
                "videoId": item.get("videoId") or item.get("id") or legacy.extract_video_id(item_url(item)),
            })
            print(f"[{idx}/{len(items)}] created: {fname}")
        except Exception as exc:
            errors.append({"file": item.get("title", f"item_{idx}"), "reason": str(exc)})

    return created, skipped, empty, errors, videos_added


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument("--max-results", type=int, default=5)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--status", action="store_true")
    args = parser.parse_args()

    if args.status:
        status = {
            "script": "local_daily_import.py",
            "active_cadence": "weekly via local_weekly_import.py",
            "default_days": 7,
            "default_max_results": 5,
            "raw_dir": str(RAW_DIR),
            "import_logs": str(IMPORT_LOGS),
        }
        print(json.dumps(status, ensure_ascii=False, indent=2))
        return 0

    now_local = datetime.now()
    now_utc = datetime.now(timezone.utc)
    log = {
        "timestamp_local": now_local.strftime("%Y-%m-%d %H:%M:%S"),
        "timestamp_utc": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "status": "success",
        "method": "LOCAL 2-step: grow_media + leandrocb88 startUrls",
        "channels_queried": len(legacy.CHANNELS),
        "days_filter": args.days,
        "max_results_per_channel": args.max_results,
        "errors": [],
    }

    try:
        discovery_payload = {
            "channelUrls": legacy.CHANNELS,
            "maxResults": args.max_results,
            "videoType": "long",
            "sortOrder": "latest",
        }
        run1, ds1, discovered = call_actor(DISCOVERY_ACTOR, discovery_payload)
        selected, discovery_errors, unknown_dates = classify_discovery(discovered, args.days, now_local.date())
        urls = [f"https://www.youtube.com/watch?v={ident}" for ident in selected]

        log.update({
            "apify_run_id_step1": run1,
            "dataset_id_step1": ds1,
            "videos_step1_discovered": len(discovered),
            "videos_step2_filtered_recent": len(urls),
            "discovery_errors": discovery_errors,
            "discovery_unknown_date_ids": unknown_dates,
            "selected_video_ids": sorted(selected),
            "selected_video_urls": urls,
        })
        # Preserve the exact request manifest before any paid transcription step.
        IMPORT_LOGS.mkdir(parents=True, exist_ok=True)
        selection_path = IMPORT_LOGS / f"selection-{now_local.strftime('%Y-%m-%d-%H%M%S-%f')}.json"
        with selection_path.open("x", encoding="utf-8") as f:
            json.dump({"run_id": run1, "dataset_id": ds1, "selected_video_ids": sorted(selected), "startUrls": urls, "discovery_errors": discovery_errors}, f, ensure_ascii=False, indent=2)
        log["selection_manifest"] = str(selection_path)

        if args.dry_run or not urls:
            log.update({
                "status": "dry_run" if args.dry_run else ("partial_error" if discovery_errors else "success"),
                "apify_run_id_step2": None,
                "dataset_id_step2": None,
                "videos_step2_returned": 0,
                "files_created_raw": 0,
                "files_skipped_existing": 0,
                "files_empty_transcript": 0,
                "videos_added": [],
            })
            path = write_log(log)
            print(f"Log written: {path}")
            return 0

        transcript_payload = {
            "startUrls": urls,
            "downloadSubtitles": True,
            "subtitleLanguage": "en",
            "preferAutoSubtitles": True,
            "includeTimestamps": False,
            "maxConcurrency": 5,
        }
        run2, ds2, transcript_items = call_actor(TRANSCRIPT_ACTOR, transcript_payload)
        qualified, return_issues, date_recovered, missing = reconcile_returns(transcript_items, selected)
        created, skipped, empty, errors, videos_added = save_transcripts(qualified)
        log.update({
            "apify_run_id_step2": run2,
            "dataset_id_step2": ds2,
            "videos_step2_returned": len(transcript_items),
            "returned_video_ids": sorted({item_video_id(i) for i in transcript_items if item_video_id(i)}),
            "qualified_returned_video_ids": sorted({item_video_id(i) for i in qualified}),
            "missing_video_ids": missing,
            "return_issues": return_issues,
            "dates_recovered": date_recovered,
            "files_created_raw": created,
            "files_skipped_existing": skipped,
            "files_empty_transcript": empty,
            "errors": errors,
            "videos_added": videos_added,
        })
        if errors or discovery_errors or return_issues or missing:
            log["status"] = "partial_error" if created or skipped else "error"
        path = write_log(log)
        print(f"Log written: {path}")
        return 0 if log["status"] in {"success", "partial_error"} else 1
    except Exception as exc:
        log["status"] = "error"
        log["errors"] = [{"reason": str(exc)}]
        path = write_log(log)
        print(f"ERROR: {exc}")
        print(f"Log written: {path}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
