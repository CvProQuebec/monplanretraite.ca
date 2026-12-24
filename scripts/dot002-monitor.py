"""Read-only DOT-002 coverage check. No network, model, or source writes."""
import argparse
import datetime as dt
import json
import re
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports/content"
BASE = Path.home() / "MonPlanRetraiteTranscriptMaster"
ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def video_id(value):
    if isinstance(value, dict):
        for key in ("videoId", "id", "url", "videoUrl"):
            if key in value and (v := video_id(value[key])):
                return v
        return None
    if not isinstance(value, str):
        return None
    if ID.fullmatch(value):
        return value
    uri = urlparse(value)
    if uri.hostname in ("www.youtube.com", "youtube.com", "m.youtube.com"):
        v = parse_qs(uri.query).get("v", [""])[0]
    elif uri.hostname == "youtu.be":
        v = uri.path.strip("/")
    else:
        return None
    return v if ID.fullmatch(v) else None


def date_ok(value, as_of):
    try:
        return dt.date.fromisoformat(value) <= as_of
    except (ValueError, TypeError):
        return False


def header(path):
    if not path.is_file():
        return {}
    with path.open(encoding="utf-8-sig", errors="replace") as f:
        return dict((k.strip(), v.strip()) for line in (f.readline() for _ in range(6))
                    if ":" in line for k, v in [line.split(":", 1)])


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def export_items(path, key=None):
    data = read_json(path)
    if key and isinstance(data, dict):
        data = data[key]
    if not isinstance(data, list):
        raise ValueError("Expected an exported list")
    return data


def item_url(value):
    if isinstance(value, dict):
        return value.get("url") or value.get("videoUrl") or ""
    return value if isinstance(value, str) else ""


def inspect(base, log, as_of, selected_export=None, returned_export=None, discovery_export=None):
    data = read_json(log)
    selected = data["videos_step2_filtered_recent"]
    returned = data["videos_step2_returned"]
    rows = []
    for v in data.get("videos_added", []):
        name = v["filename"]
        if Path(name).name != name:
            raise ValueError("Unsafe filename")
        raw = base / "raw_transcripts" / name
        clean = base / "cleaned_transcripts" / name
        h = header(clean)
        rows.append(dict(id=v.get("videoId"), title=v.get("title"), date=h.get("Date"),
                         source=h.get("Source"), raw_present=raw.is_file(),
                         cleaned_present=clean.is_file(),
                         id_agrees=bool(v.get("videoId")) and h.get("VideoID") == v.get("videoId"),
                         date_valid=date_ok(h.get("Date"), as_of)))
    history = []
    for p in sorted((base / "import_logs").glob("import-*.json")):
        d = read_json(p)
        if "videos_step2_filtered_recent" in d and "videos_step2_returned" in d:
            history.append(max(0, d["videos_step2_filtered_recent"] - d["videos_step2_returned"]))
    missing_ids = None
    export_status = "unavailable"
    discovery_errors = []
    unknown_requests = []
    video_requests = None
    discovery_items = export_items(discovery_export) if discovery_export else []
    errors_by_url = {item_url(x): x for x in discovery_items if isinstance(x, dict) and x.get("error")}
    for v in rows:
        if v["date_valid"]:
            continue
        dates = {str(x.get("date", ""))[:10] for x in discovery_items
                 if isinstance(x, dict) and video_id(x) == v["id"] and x.get("type") == "video"}
        dates = {d for d in dates if date_ok(d, as_of)}
        if len(dates) == 1:
            v["discovery_date_evidence"] = dates.pop()
    if bool(selected_export) != bool(returned_export):
        raise ValueError("Both original run exports are required for ID reconciliation")
    if selected_export and returned_export:
        selected_items = export_items(selected_export, "startUrls")
        returned_items = export_items(returned_export)
        sid = [video_id(x) for x in selected_items]
        rid = [video_id(x) for x in returned_items]
        s, r = set(x for x in sid if x), set(x for x in rid if x)
        for x, identity in zip(selected_items, sid):
            if identity:
                continue
            u = item_url(x)
            if u in errors_by_url:
                discovery_errors.append({"url": u, "error": errors_by_url[u]["error"]})
            else:
                unknown_requests.append(u)
        if (unknown_requests or None in rid or len(selected_items) != selected or len(returned_items) != returned
                or len(s) != sum(x is not None for x in sid) or len(r) != returned or not r <= s
                or len({x['url'] for x in discovery_errors}) != len(discovery_errors)):
            export_status = "inconsistent: counts, IDs, or membership"
        else:
            missing_ids = sorted(s-r)
            video_requests = len(s)
            export_status = "reconciled"
    return dict(as_of=as_of.isoformat(), source_log=str(log), selected=selected,
                returned=returned, gap=selected-returned, created=data["files_created_raw"],
                skipped=data["files_skipped_existing"], empty=data["files_empty_transcript"],
                rows=rows, historical_runs=len(history), historical_gap_events=sum(history),
                affected_runs=sum(x>0 for x in history),
                run_id=data.get("apify_run_id_step2"), dataset_id=data.get("dataset_id_step2"),
                missing_ids=missing_ids, export_status=export_status, video_requests=video_requests,
                discovery_errors=discovery_errors, unknown_requests=unknown_requests,
                status="coverage_incomplete" if selected != returned or any(not all(
                    v[k] for k in ("raw_present", "cleaned_present", "id_agrees", "date_valid")) for v in rows)
                else "counts_match_check_identity")


def render(d):
    lines = ["# DOT-002 — Contrôle de couverture", "", f"Date : {d['as_of']}",
             f"Journal : `{d['source_log']}`", "",
             f"- {d['selected']} demandes, {d['returned']} retours, écart : {d['gap']}.",
             f"- {d['created']} nouveaux fichiers, {d['skipped']} préexistants, {d['empty']} vides.",
             f"- {d['historical_gap_events']} écarts de comptage cumulés dans {d['affected_runs']} lots sur {d['historical_runs']} (pas un décompte d'IDs uniques).",
             f"- État : {d['status']}; rapprochement des exports : {d['export_status']}.",
             f"- Lot de transcription Apify : `{d['run_id']}`; dataset : `{d['dataset_id']}`.",
             "", "## Nouveaux fichiers vérifiés", "",
             "| Vidéo | Brut | Nettoyé | ID conforme | Date valide |",
             "|---|---|---|---|---|"]
    yn = lambda x: "oui" if x else "non"
    for r in d["rows"]:
        lines.append(f"| {r['id']} {r['title'].replace('|','/')} | {yn(r['raw_present'])} | {yn(r['cleaned_present'])} | {yn(r['id_agrees'])} | {yn(r['date_valid'])} |")
    lines += ["", "## Écarts", ""]
    if d["missing_ids"] is None:
        lines.append("IDs non retournés indéterminables sans les exports originaux entrée/sortie du lot. Ne pas inventer ni relancer une collecte.")
    else:
        lines.append(f"Vidéos demandées : {d['video_requests']}; IDs non retournés : " + (", ".join(d["missing_ids"]) or "aucun"))
        if d["discovery_errors"]:
            lines += ["", "Erreurs de découverte transmises à tort à l'étape transcription :"]
            lines += [f"- {x['url']} : {x['error']}" for x in d["discovery_errors"]]
    for r in d['rows']:
        if r.get('discovery_date_evidence'):
            lines.append(f"- {r['id']} : date étayée par l'étape découverte : {r['discovery_date_evidence']}; métadonnée locale non modifiée.")
    lines += ["", "Aucune publication, collecte, inférence ou modification des transcriptions. Le rapport n’est pas une preuve de validité fiscale."]
    return "\n".join(lines) + "\n"


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--base", type=Path, default=BASE)
    p.add_argument("--log", type=Path)
    p.add_argument("--date", type=dt.date.fromisoformat, required=True)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--selected-export", type=Path)
    p.add_argument("--returned-export", type=Path)
    p.add_argument("--discovery-export", type=Path, help="Discovery metadata/errors; may be a relevant subset of the original dataset")
    a = p.parse_args()
    log = a.log or sorted((a.base / "import_logs").glob("import-*.json"))[-1]
    d = inspect(a.base, log, a.date, a.selected_export, a.returned_export, a.discovery_export)
    out = a.output.resolve()
    if not out.is_relative_to(REPORTS.resolve()) or out == REPORTS.resolve():
        raise SystemExit("Output must be inside reports/content")
    out.mkdir(parents=True, exist_ok=False)
    (out / "coverage.json").write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    (out / "coverage.md").write_text(render(d), encoding="utf-8")
    print(d["status"], "=", d["gap"], "unreturned items; export status:", d["export_status"])


if __name__ == "__main__":
    main()
