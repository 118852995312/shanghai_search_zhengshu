#!/usr/bin/env python3
"""抓取 providers.js 里全部公告页的附件链接，缓存结果到 _scrape/announcements.json。

只读公告页 HTML（不解析附件内容），用于摸清附件格式分布。
"""
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_scrape" / "announcements.json"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
BASE = "https://rsj.sh.gov.cn"


def load_providers():
    text = (ROOT / "data" / "providers.js").read_text(encoding="utf-8")
    i = text.find("window.PROVIDERS=")
    raw = text[i + len("window.PROVIDERS="):].strip().rstrip(";").strip()
    return json.loads(raw)


def fetch(url, tries=3):
    last = None
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=45) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(1.5 * (n + 1))
    raise last


def attachment_links(html):
    links = []
    for h in re.findall(r'href="([^"]+)"', html):
        if re.search(r"\.(pdf|docx?|ofd|xlsx?|zip|wps)(\?|$)", h, re.I):
            links.append(h if h.startswith("http") else BASE + h)
    # 去重保序
    seen, out = set(), []
    for h in links:
        if h not in seen:
            seen.add(h)
            out.append(h)
    return out


def main():
    provs = load_providers()
    cache = {}
    if OUT.exists():
        cache = json.loads(OUT.read_text(encoding="utf-8"))

    todo = []
    for name, items in provs.items():
        for it in items:
            if it["url"] not in cache:
                todo.append((name, it))
    print(f"待抓 {len(todo)} 个公告页（已缓存 {len(cache)}）")

    for n, (name, it) in enumerate(todo, 1):
        try:
            html = fetch(it["url"]).decode("utf-8", "ignore")
            m = re.search(r"<title>(.*?)</title>", html, re.S)
            title = re.sub(r"<[^>]+>", "", m.group(1)).strip() if m else ""
            cache[it["url"]] = {
                "cert": name,
                "org": it.get("org", ""),
                "date": it.get("date", ""),
                "title": title,
                "attachments": attachment_links(html),
            }
            print(f"[{n}/{len(todo)}] {name} → {len(cache[it['url']]['attachments'])} 个附件")
        except Exception as e:  # noqa: BLE001
            cache[it["url"]] = {"cert": name, "org": it.get("org", ""),
                                "date": it.get("date", ""), "error": str(e)}
            print(f"[{n}/{len(todo)}] {name} ✗ {e}")
        if n % 10 == 0:
            OUT.parent.mkdir(exist_ok=True)
            OUT.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
        time.sleep(0.3)

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")

    from collections import Counter
    exts = Counter()
    for v in cache.values():
        for a in v.get("attachments", []):
            ext = re.search(r"\.([a-z0-9]+)(?:\?|$)", a, re.I)
            exts[ext.group(1).lower() if ext else "?"] += 1
    print("\n附件格式分布:", dict(exts))
    print(f"无附件公告: {sum(1 for v in cache.values() if not v.get('attachments'))}")


if __name__ == "__main__":
    main()
