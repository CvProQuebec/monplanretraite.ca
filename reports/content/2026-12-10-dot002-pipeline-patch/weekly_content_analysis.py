#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate the weekly MonPlanRetraite transcript-vs-blog report.

This script is deterministic and local. It does not publish anything.
It writes one persistent Markdown report under rapport_archives/ with a
machine-readable JSON summary near the top.
"""

from __future__ import annotations

import argparse
import json
import re
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from pathlib import Path


BASE = Path(__file__).resolve().parent
CLEANED_DIR = BASE / "cleaned_transcripts"
REPORT_DIR = BASE / "rapport_archives"
SITE_POSTS_DIR = Path("E:/PRJ/Web/monplanretraite/src/pages/blog/posts")
LOCAL_BLOG_FR = BASE / "Blog"
LOCAL_BLOG_EN = BASE / "BlogEN"


@dataclass
class Transcript:
    path: Path
    title: str
    channel: str
    date_text: str
    source: str
    body: str


@dataclass
class Post:
    path: Path
    slug: str
    title: str
    language: str
    body: str


def parse_date_text(value: str) -> date | None:
    match = re.search(r"(20\d{2})-(\d{2})-(\d{2})", value or "")
    if not match:
        return None
    try:
        return date(int(match.group(1)), int(match.group(2)), int(match.group(3)))
    except ValueError:
        return None


def mojibake_score(text: str) -> int:
    markers = ("Ã", "Â", "â€", "â€™", "â€œ", "â€\u009d")
    return sum(text.count(marker) for marker in markers)


def repair_text(text: str) -> str:
    if not text or mojibake_score(text) == 0:
        return text
    candidates = [text]
    for encoding in ("cp1252", "latin-1"):
        try:
            candidates.append(text.encode(encoding, errors="ignore").decode("utf-8", errors="ignore"))
        except UnicodeError:
            pass
    return min(candidates, key=mojibake_score)


def frontmatter_value(content: str, key: str) -> str:
    if not content.startswith("---"):
        return ""
    parts = content.split("---", 2)
    if len(parts) < 3:
        return ""
    pattern = re.compile(rf"^{re.escape(key)}\s*:\s*(.+)$", re.MULTILINE)
    match = pattern.search(parts[1])
    return repair_text(match.group(1).strip().strip("'\"")) if match else ""


def split_frontmatter(content: str) -> str:
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            return parts[2].strip()
    return content.strip()


def transcript_metadata(content: str, key: str) -> str:
    pattern = re.compile(rf"^{re.escape(key)}\s*:\s*(.+)$", re.MULTILINE)
    match = pattern.search(content[:2000])
    return repair_text(match.group(1).strip()) if match else ""


def transcript_body(content: str) -> str:
    lines = content.splitlines()
    for idx, line in enumerate(lines[:30]):
        if line.count("-") >= 20 or line.count("\u2500") >= 20:
            return "\n".join(lines[idx + 1 :]).strip()
    return content.strip()


def words(text: str) -> set[str]:
    stop = {
        "about", "after", "avec", "dans", "from", "have", "pour", "that",
        "this", "vous", "your", "will", "with", "the", "and", "les", "des",
        "une", "est", "are", "can", "pas", "plus", "retirement", "retraite",
    }
    found = {w.lower() for w in re.findall(r"[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'-]{3,}", text)}
    return {w for w in found if w not in stop}


def similarity(a: str, b: str) -> int:
    wa = words(a)
    wb = words(b)
    if not wa or not wb:
        return 0
    return round(len(wa & wb) / len(wa | wb) * 100)


def load_transcripts(days: int) -> list[Transcript]:
    cutoff = date.today() - timedelta(days=days)
    items: list[Transcript] = []
    if not CLEANED_DIR.exists():
        return items

    for path in CLEANED_DIR.glob("*.txt"):
        file_date = parse_date_text(path.name)
        if file_date is None:
            content_for_meta = ""
            try:
                content_for_meta = repair_text(path.read_text(encoding="utf-8", errors="replace"))
            except OSError:
                continue
            file_date = parse_date_text(transcript_metadata(content_for_meta, "Date"))
        if file_date is None or file_date < cutoff:
            continue
        try:
            content = repair_text(path.read_text(encoding="utf-8", errors="replace"))
        except OSError:
            continue
        items.append(
            Transcript(
                path=path,
                title=transcript_metadata(content, "Title") or path.stem,
                channel=transcript_metadata(content, "Channel"),
                date_text=(file_date.isoformat() if file_date else transcript_metadata(content, "Date")),
                source=transcript_metadata(content, "Source"),
                body=repair_text(transcript_body(content)),
            )
        )
    return sorted(items, key=lambda item: (item.date_text, item.title), reverse=True)


def post_dirs() -> list[tuple[Path, str]]:
    dirs: list[tuple[Path, str]] = []
    if (SITE_POSTS_DIR / "fr").exists():
        dirs.append((SITE_POSTS_DIR / "fr", "fr"))
    if (SITE_POSTS_DIR / "en").exists():
        dirs.append((SITE_POSTS_DIR / "en", "en"))
    if len(dirs) != 2:
        raise RuntimeError(f"Official bilingual site posts are unavailable at {SITE_POSTS_DIR}; refusing stale fallback copies")
    return dirs


def load_posts() -> list[Post]:
    posts: list[Post] = []
    for folder, lang in post_dirs():
        if not folder.exists():
            continue
        for path in folder.glob("*.md"):
            try:
                content = repair_text(path.read_text(encoding="utf-8", errors="replace"))
            except OSError:
                continue
            posts.append(
                Post(
                    path=path,
                    slug=path.stem,
                    title=frontmatter_value(content, "title") or path.stem.replace("-", " ").title(),
                    language=lang,
                    body=repair_text(split_frontmatter(content)),
                )
            )
    return posts


def analyze(days: int, limit: int) -> dict:
    transcripts = load_transcripts(days)
    posts = load_posts()
    update_candidates: list[dict] = []
    new_candidates: list[dict] = []

    for transcript in transcripts[:limit]:
        best_post: Post | None = None
        best_score = 0
        transcript_text = f"{transcript.title}\n{transcript.body[:12000]}"
        for post in posts:
            score = similarity(transcript_text, f"{post.title}\n{post.body[:12000]}")
            if score > best_score:
                best_post = post
                best_score = score

        base = {
            "transcript_title": transcript.title,
            "transcript_channel": transcript.channel,
            "transcript_date": transcript.date_text,
            "transcript_path": str(transcript.path),
            "source": transcript.source,
            "score": best_score,
        }

        if best_post and best_score >= 9:
            update_candidates.append(
                {
                    **base,
                    "type": "update",
                    "priority": "high" if best_score < 16 else "medium",
                    "article_slug": best_post.slug,
                    "article_title": best_post.title,
                    "article_language": best_post.language,
                    "article_path": str(best_post.path),
                    "reason": "Recent transcript overlaps an existing article but may add fresh examples or 2026 details.",
                }
            )
        else:
            new_candidates.append(
                {
                    **base,
                    "type": "new_article",
                    "priority": "high",
                    "proposed_title": transcript.title,
                    "reason": "No strong matching article was found for this recent transcript.",
                }
            )

    update_candidates.sort(key=lambda item: (item["priority"] != "high", item["score"]))
    new_candidates.sort(key=lambda item: item["transcript_date"], reverse=True)

    return {
        "report_date": date.today().isoformat(),
        "cadence": "weekly",
        "days_covered": days,
        "transcripts_analyzed": len(transcripts[:limit]),
        "transcripts_available_recent": len(transcripts),
        "posts_analyzed": len(posts),
        "update_candidates": update_candidates[:6],
        "new_article_candidates": new_candidates[:6],
        "publication_policy": "AWAITING_USER_APPROVAL; publish at most 1-2 approved articles per week.",
        "no_recommendation_reason": "" if transcripts else f"No cleaned transcripts found in the last {days} days.",
    }


def report_markdown(summary: dict) -> str:
    lines: list[str] = []
    lines.append("# Rapport d'analyse hebdomadaire - Transcriptions vs articles")
    lines.append("")
    lines.append("```json")
    lines.append(json.dumps(summary, ensure_ascii=False, indent=2))
    lines.append("```")
    lines.append("")
    lines.append("## Resume executif")
    lines.append("")
    lines.append(f"- Cadence: {summary['cadence']}")
    lines.append(f"- Fenetre analysee: {summary['days_covered']} jours")
    lines.append(f"- Transcriptions recentes analysees: {summary['transcripts_analyzed']}")
    lines.append(f"- Articles compares: {summary['posts_analyzed']}")
    lines.append(f"- Candidats de mise a jour: {len(summary['update_candidates'])}")
    lines.append(f"- Candidats de nouveaux articles: {len(summary['new_article_candidates'])}")
    lines.append("- Publication: aucune publication automatique; approbation explicite requise.")
    if summary["no_recommendation_reason"]:
        lines.append(f"- Raison sans recommandation: {summary['no_recommendation_reason']}")
    lines.append("")
    lines.append("## Candidats de mise a jour")
    lines.append("")
    if summary["update_candidates"]:
        for idx, item in enumerate(summary["update_candidates"], 1):
            lines.append(f"### {idx}. {item['article_title']}")
            lines.append(f"- Priorite: {item['priority']}")
            lines.append(f"- Article: `{item['article_path']}`")
            lines.append(f"- Transcription: {item['transcript_title']} ({item['transcript_channel']}, {item['transcript_date']})")
            lines.append(f"- Similarite heuristique: {item['score']}%")
            lines.append(f"- Raison: {item['reason']}")
            lines.append("")
    else:
        lines.append("Aucun candidat de mise a jour cette semaine.")
        lines.append("")
    lines.append("## Candidats de nouveaux articles")
    lines.append("")
    if summary["new_article_candidates"]:
        for idx, item in enumerate(summary["new_article_candidates"], 1):
            lines.append(f"### {idx}. {item['proposed_title']}")
            lines.append(f"- Priorite: {item['priority']}")
            lines.append(f"- Source: {item['transcript_channel']} ({item['transcript_date']})")
            lines.append(f"- Transcription: `{item['transcript_path']}`")
            lines.append(f"- Raison: {item['reason']}")
            lines.append("")
    else:
        lines.append("Aucun nouveau sujet prioritaire cette semaine.")
        lines.append("")
    lines.append("## Prochaine etape")
    lines.append("")
    lines.append("Generer les propositions hebdomadaires, puis attendre l'approbation utilisateur avant toute publication.")
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate weekly MonPlanRetraite content analysis.")
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument("--limit", type=int, default=30, help="Maximum recent transcripts to compare.")
    parser.add_argument("--status", action="store_true", help="Show input counts without writing a report.")
    args = parser.parse_args()

    if args.status:
        print(json.dumps({
            "cleaned_transcripts_recent": len(load_transcripts(args.days)),
            "posts": len(load_posts()),
            "report_dir": str(REPORT_DIR),
        }, ensure_ascii=False, indent=2))
        return 0

    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    summary = analyze(args.days, args.limit)
    output = REPORT_DIR / f"rapport-analyse-transcriptions-articles-{summary['report_date']}.md"
    output.write_text(report_markdown(summary), encoding="utf-8")
    print(f"Report written: {output}")
    print(json.dumps({
        "status": "success",
        "report": str(output),
        "transcripts_analyzed": summary["transcripts_analyzed"],
        "update_candidates": len(summary["update_candidates"]),
        "new_article_candidates": len(summary["new_article_candidates"]),
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
