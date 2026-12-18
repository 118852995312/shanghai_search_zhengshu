#!/usr/bin/env python3
"""下载 providers 公告附件并抽取文本。

- 附件缓存到 _scrape/pdf/，文本缓存到 _scrape/text/
- 逐份记录字符数，字符数过小视为扫描件（无文字层）
- 结果写入 _scrape/files.json
"""
import hashlib
import io
import json
import re
import sys
import time
import urllib.request
import zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
PDF_DIR = ROOT / "_scrape" / "pdf"
TXT_DIR = ROOT / "_scrape" / "text"
FILES = ROOT / "_scrape" / "files.json"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
MAX_BYTES = 30 * 1024 * 1024


def fetch(url, tries=3):
    last = None
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(1.5 * (n + 1))
    raise last


def pdf_text(path: Path) -> str:
    text = ""
    try:
        import pypdf
        reader = pypdf.PdfReader(str(path))
        parts = []
        for page in reader.pages[:40]:
            parts.append(page.extract_text() or "")
        text = "\n".join(parts)
    except Exception:  # noqa: BLE001
        text = ""
    if len(text.strip()) < 40:
        try:
            from pdfminer.high_level import extract_text as pm_text
            alt = pm_text(str(path), maxpages=40) or ""
            if len(alt.strip()) > len(text.strip()):
                text = alt
        except Exception:  # noqa: BLE001
            pass
    return text


def docx_text(path: Path) -> str:
    try:
        with zipfile.ZipFile(path) as z:
            xml = z.read("word/document.xml").decode("utf-8", "ignore")
        xml = re.sub(r"</w:p>", "\n", xml)
        xml = re.sub(r"<w:tab[^>]*/>", "\t", xml)
        return re.sub(r"<[^>]+>", "", xml)
    except Exception:  # noqa: BLE001
        return ""


def main():
    ann = json.loads((ROOT / "_scrape" / "announcements.json").read_text(encoding="utf-8"))
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    TXT_DIR.mkdir(parents=True, exist_ok=True)

    files = {}
    if FILES.exists():
        files = json.loads(FILES.read_text(encoding="utf-8"))

    jobs = []
    for page_url, info in ann.items():
        for a in info.get("attachments", []):
            if a in files and files[a].get("done"):
                continue
            jobs.append((info.get("cert", ""), a))

    print(f"待处理附件 {len(jobs)}")
    for n, (cert, url) in enumerate(jobs, 1):
        ext = (re.search(r"\.([a-z0-9]+)(?:\?|$)", url, re.I) or [None, "pdf"])[1].lower()
        key = hashlib.sha1(url.encode()).hexdigest()[:16]
        dest = PDF_DIR / f"{key}.{ext}"
        rec = {"cert": cert, "url": url, "path": str(dest.relative_to(ROOT))}
        try:
            if dest.exists():
                raw = dest.read_bytes()
            else:
                raw = fetch(url)
                if len(raw) > MAX_BYTES:
                    rec.update({"error": f"too large {len(raw)}"})
                    files[url] = rec
                    print(f"[{n}/{len(jobs)}] {cert} ✗ {len(raw)} bytes 过大")
                    continue
                dest.write_bytes(raw)
            rec["bytes"] = len(raw)

            if ext in ("docx", "doc", "wps"):
                text = docx_text(dest) if ext == "docx" else ""
            else:
                text = pdf_text(dest)

            txt = TXT_DIR / f"{key}.txt"
            txt.write_text(text, encoding="utf-8")
            rec["text_chars"] = len(text.strip())
            rec["scanned"] = len(text.strip()) < 50
            rec["done"] = True
            files[url] = rec
            flag = "扫描件" if rec["scanned"] else f"{rec['text_chars']} 字"
            print(f"[{n}/{len(jobs)}] {cert} → {flag} ({rec['bytes']//1024}KB)")
        except Exception as e:  # noqa: BLE001
            rec["error"] = str(e)
            files[url] = rec
            print(f"[{n}/{len(jobs)}] {cert} ✗ {e}")

        if n % 5 == 0:
            FILES.write_text(json.dumps(files, ensure_ascii=False, indent=1), encoding="utf-8")
        time.sleep(0.15)

    FILES.write_text(json.dumps(files, ensure_ascii=False, indent=1), encoding="utf-8")

    vals = list(files.values())
    print("\n汇总:")
    print("  有文字层:", sum(1 for v in vals if v.get("done") and not v.get("scanned")))
    print("  扫描件:", sum(1 for v in vals if v.get("scanned")))
    print("  出错:", sum(1 for v in vals if v.get("error")))
    certs_ok = {v["cert"] for v in vals if v.get("done") and not v.get("scanned")}
    print("  覆盖证书:", len(certs_ok))


if __name__ == "__main__":
    main()
