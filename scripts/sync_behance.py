"""Sync Behance RSS projects into works-data.js (posters/images) and reels-data.js (videos/reels)."""

from __future__ import annotations

import email.utils
import html
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKS_DATA_PATH = ROOT / "works-data.js"
REELS_DATA_PATH = ROOT / "reels-data.js"
INDEX_HTML_PATH = ROOT / "index.html"
BEHANCE_RSS_URL = "https://www.behance.net/feeds/user?username=thwahaahnaf"
START_MARKER = "/* BEHANCE_DATA_START */"
END_MARKER = "/* BEHANCE_DATA_END */"
HIDDEN_START_MARKER = "/* HIDDEN_BEHANCE_START */"
HIDDEN_END_MARKER = "/* HIDDEN_BEHANCE_END */"
REELS_START_MARKER = "/* REELS_DATA_START */"
REELS_END_MARKER = "/* REELS_DATA_END */"
HIDDEN_REELS_START_MARKER = "/* HIDDEN_REELS_START */"
HIDDEN_REELS_END_MARKER = "/* HIDDEN_REELS_END */"


def extract_gallery_id(url: str) -> str | None:
    match = re.search(r"/gallery/(\d+)", url or "")
    return match.group(1) if match else None


def infer_category(title: str, desc: str) -> tuple[str, str]:
    text = f"{title} {desc}".lower()
    if re.search(r"\b(ui|ux|ui/ux|app|web|website|landing|login|mobile|dashboard|figma|saas)\b", text):
        return "uiux", "UI/UX Design"
    return "graphic", "Graphic Design & Branding"


def is_behance_video(title: str, clean_desc: str, raw_html: str) -> bool:
    text = f"{title} {clean_desc}".lower()
    raw_lower = (raw_html or "").lower()
    if re.search(r"\.(mp4|mov|webm)\b", raw_lower) or "<video" in raw_lower:
        return True
    return bool(
        re.search(
            r"\b(video|videos|videography|reel|reels|edit|editing|motion\s+graphics|motion\s+reel|showreel|film|teaser|trailer|promo\s+video)\b",
            text,
        )
    )


def extract_video_src(raw_html: str) -> str | None:
    match = re.search(r"""https?://[^\s'"]+\.(?:mp4|webm|mov)(?:\?[^\s'"]*)?""", raw_html or "", re.IGNORECASE)
    return match.group(0) if match else None


def format_pub_date(raw_date: str) -> str:
    if not raw_date:
        return "Recent"
    try:
        dt = email.utils.parsedate_to_datetime(raw_date)
        return f"{dt.strftime('%B')} {dt.day}, {dt.year}"
    except (TypeError, ValueError):
        return raw_date


def strip_html(raw_html: str) -> str:
    no_tags = re.sub(r"<[^>]*>", " ", raw_html or "")
    return re.sub(r"\s+", " ", html.unescape(no_tags)).strip()


def extract_image(raw_html: str) -> tuple[str, str]:
    match = re.search(r"""<img[^>]+src=['"]([^'"]+)['"]""", raw_html or "", re.IGNORECASE)
    if not match:
        return "", ""
    fallback = match.group(1)
    image = fallback.replace("/projects/404/", "/projects/max_808/")
    return image, fallback


def load_marked_json(js_text: str, start_marker: str, end_marker: str, var_name: str) -> list:
    if start_marker not in js_text or end_marker not in js_text:
        return []
    start_idx = js_text.index(start_marker) + len(start_marker)
    end_idx = js_text.index(end_marker)
    block = js_text[start_idx:end_idx].strip()
    prefix = f"window.{var_name} ="
    json_str = block[len(prefix) :].strip().rstrip(";").strip()
    return json.loads(json_str) if json_str else []


def replace_marked_json(js_text: str, start_marker: str, end_marker: str, var_name: str, data: list) -> str:
    start_idx = js_text.index(start_marker) + len(start_marker)
    end_idx = js_text.index(end_marker)
    new_block = f"\nwindow.{var_name} = " + json.dumps(data, indent=2, ensure_ascii=False) + ";\n"
    return js_text[:start_idx] + new_block + js_text[end_idx:]


def fetch_rss_items() -> list[dict]:
    req = urllib.request.Request(
        BEHANCE_RSS_URL,
        headers={"User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        xml_bytes = resp.read()

    root = ET.fromstring(xml_bytes)
    items = []
    for item in root.findall("./channel/item"):
        items.append(
            {
                "title": (item.findtext("title") or "").strip(),
                "link": (item.findtext("link") or "").strip(),
                "pubDate": (item.findtext("pubDate") or "").strip(),
                "description": (item.findtext("description") or "").strip(),
            }
        )
    return items


def merge_feed(
    existing_works: list[dict],
    existing_reels: list[dict],
    rss_items: list[dict],
    hidden_gids: set[str],
    hidden_reel_ids: set[str],
) -> tuple[list[dict], list[dict], int]:
    by_gid = {}
    custom_local = []
    for work in existing_works:
        gid = extract_gallery_id(work.get("url", ""))
        if gid:
            by_gid[gid] = work
        else:
            custom_local.append(work)

    existing_reel_ids = {str(r.get("id", "")) for r in existing_reels}
    seen_gids = set()
    merged_works = list(custom_local)
    new_reels = []

    for item in rss_items:
        gid = extract_gallery_id(item["link"])
        if gid:
            seen_gids.add(gid)

        title = item["title"] or "Behance Project"
        raw_desc = item["description"]
        clean_desc = strip_html(raw_desc)
        image, fallback = extract_image(raw_desc)
        existing_work = by_gid.get(gid) if gid else None

        reel_id = f"behance-reel-{gid}" if gid else f"behance-reel-{re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')}"
        if not existing_work and is_behance_video(title, clean_desc, raw_desc):
            if reel_id not in hidden_reel_ids and reel_id not in existing_reel_ids:
                direct_video = extract_video_src(raw_desc)
                new_reels.append(
                    {
                        "id": reel_id,
                        "num": "00",
                        "type": "video" if direct_video else "behance-video",
                        "title": title,
                        "src": direct_video,
                        "image": image,
                        "fallback": fallback,
                        "url": item["link"],
                        "date": format_pub_date(item["pubDate"]),
                    }
                )
            continue

        if gid and gid in hidden_gids:
            continue

        if existing_work:
            merged_works.append(existing_work)
            continue

        category, category_label = infer_category(title, clean_desc)
        slug = f"behance-{gid}" if gid else re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")

        merged_works.append(
            {
                "id": slug,
                "num": "00",
                "title": title,
                "category": category,
                "categoryLabel": category_label,
                "date": format_pub_date(item["pubDate"]),
                "views": None,
                "appreciations": None,
                "image": image,
                "fallback": fallback,
                "url": item["link"],
                "tags": [category_label, "Behance"],
                "description": clean_desc or f"Published on Behance — {title}.",
            }
        )

    for work in existing_works:
        gid = extract_gallery_id(work.get("url", ""))
        if gid and gid not in seen_gids and gid not in hidden_gids:
            merged_works.append(work)

    for idx, work in enumerate(merged_works, start=1):
        work["num"] = str(idx).zfill(2)

    merged_reels = list(existing_reels)
    if new_reels:
        without_etc = [r for r in merged_reels if r.get("type") != "etc"]
        etc_cards = [r for r in merged_reels if r.get("type") == "etc"]
        merged_reels = without_etc + new_reels + etc_cards
        for idx, reel in enumerate(merged_reels, start=1):
            reel["num"] = str(idx).zfill(2)

    return merged_works, merged_reels, len(new_reels)


def update_index_counts(works: list[dict]) -> None:
    html_text = INDEX_HTML_PATH.read_text(encoding="utf-8")
    total = str(len(works)).zfill(2)
    uiux = str(sum(1 for w in works if w.get("category") == "uiux")).zfill(2)
    graphic = str(sum(1 for w in works if w.get("category") == "graphic")).zfill(2)

    replacements = [
        (r'(<span class="stat-value" id="aboutProjectCount">)[^<]*(</span>)', rf"\g<1>{total}\g<2>"),
        (r'(<sup class="works-title-sup" id="worksTitleSup">)[^<]*(</sup>)', rf"\g<1>{total}\g<2>"),
        (r'(<span class="filter-count" id="filterCountAll">)[^<]*(</span>)', rf"\g<1>{total}\g<2>"),
        (r'(<span class="filter-count" id="filterCountUiux">)[^<]*(</span>)', rf"\g<1>{uiux}\g<2>"),
        (r'(<span class="filter-count" id="filterCountGraphic">)[^<]*(</span>)', rf"\g<1>{graphic}\g<2>"),
    ]
    for pattern, repl in replacements:
        html_text = re.sub(pattern, repl, html_text)

    INDEX_HTML_PATH.write_text(html_text, encoding="utf-8")


def main() -> None:
    works_js = WORKS_DATA_PATH.read_text(encoding="utf-8")
    reels_js = REELS_DATA_PATH.read_text(encoding="utf-8")
    existing_works = load_marked_json(works_js, START_MARKER, END_MARKER, "PORTFOLIO_WORKS")
    hidden_gids = set(str(x) for x in load_marked_json(works_js, HIDDEN_START_MARKER, HIDDEN_END_MARKER, "PORTFOLIO_HIDDEN_GALLERIES"))
    existing_reels = load_marked_json(reels_js, REELS_START_MARKER, REELS_END_MARKER, "PORTFOLIO_REELS")
    hidden_reel_ids = set(str(x) for x in load_marked_json(reels_js, HIDDEN_REELS_START_MARKER, HIDDEN_REELS_END_MARKER, "PORTFOLIO_HIDDEN_REELS"))

    rss_items = fetch_rss_items()
    if not rss_items:
        print("No RSS items returned; keeping existing data.")
        return

    updated_works, updated_reels, added_reels = merge_feed(
        existing_works, existing_reels, rss_items, hidden_gids, hidden_reel_ids
    )

    updated_works_js = replace_marked_json(works_js, START_MARKER, END_MARKER, "PORTFOLIO_WORKS", updated_works)
    WORKS_DATA_PATH.write_text(updated_works_js, encoding="utf-8")
    update_index_counts(updated_works)

    if added_reels:
        updated_reels_js = replace_marked_json(reels_js, REELS_START_MARKER, REELS_END_MARKER, "PORTFOLIO_REELS", updated_reels)
        REELS_DATA_PATH.write_text(updated_reels_js, encoding="utf-8")

    print(f"Synced {len(updated_works)} works and {added_reels} new Behance reel(s).")


if __name__ == "__main__":
    main()
