"""Sync Behance RSS projects into works-data.js and update index.html counts."""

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
INDEX_HTML_PATH = ROOT / "index.html"
BEHANCE_RSS_URL = "https://www.behance.net/feeds/user?username=thwahaahnaf"
START_MARKER = "/* BEHANCE_DATA_START */"
END_MARKER = "/* BEHANCE_DATA_END */"


def extract_gallery_id(url: str) -> str | None:
    match = re.search(r"/gallery/(\d+)", url or "")
    return match.group(1) if match else None


def infer_category(title: str, desc: str) -> tuple[str, str]:
    text = f"{title} {desc}".lower()
    if re.search(r"\b(ui|ux|ui/ux|app|web|website|landing|login|mobile|dashboard|figma|saas)\b", text):
        return "uiux", "UI/UX Design"
    return "graphic", "Graphic Design & Branding"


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


def load_existing_works(js_text: str) -> list[dict]:
    start_idx = js_text.index(START_MARKER) + len(START_MARKER)
    end_idx = js_text.index(END_MARKER)
    block = js_text[start_idx:end_idx].strip()
    prefix = "window.PORTFOLIO_WORKS ="
    json_str = block[len(prefix) :].strip().rstrip(";").strip()
    return json.loads(json_str)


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


def merge_works(existing: list[dict], rss_items: list[dict]) -> list[dict]:
    by_gid = {}
    custom_local = []
    for work in existing:
        gid = extract_gallery_id(work.get("url", ""))
        if gid:
            by_gid[gid] = work
        else:
            custom_local.append(work)

    seen = set()
    merged = list(custom_local)

    for item in rss_items:
        gid = extract_gallery_id(item["link"])
        if gid:
            seen.add(gid)

        if gid and gid in by_gid:
            merged.append(by_gid[gid])
            continue

        title = item["title"] or "Behance Project"
        clean_desc = strip_html(item["description"])
        image, fallback = extract_image(item["description"])
        category, category_label = infer_category(title, clean_desc)
        slug = f"behance-{gid}" if gid else re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")

        merged.append(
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

    for work in existing:
        gid = extract_gallery_id(work.get("url", ""))
        if gid and gid not in seen:
            merged.append(work)

    for idx, work in enumerate(merged, start=1):
        work["num"] = str(idx).zfill(2)

    return merged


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
    js_text = WORKS_DATA_PATH.read_text(encoding="utf-8")
    existing = load_existing_works(js_text)
    rss_items = fetch_rss_items()
    if not rss_items:
        print("No RSS items returned; keeping existing works.")
        return

    updated = merge_works(existing, rss_items)
    new_block = "\nwindow.PORTFOLIO_WORKS = " + json.dumps(updated, indent=2, ensure_ascii=False) + ";\n"
    start_idx = js_text.index(START_MARKER) + len(START_MARKER)
    end_idx = js_text.index(END_MARKER)
    updated_js = js_text[:start_idx] + new_block + js_text[end_idx:]

    WORKS_DATA_PATH.write_text(updated_js, encoding="utf-8")
    update_index_counts(updated)
    print(f"Synced {len(updated)} works from Behance RSS.")


if __name__ == "__main__":
    main()
