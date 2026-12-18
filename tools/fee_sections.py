#!/usr/bin/env python3
"""导出每份公告里「收费标准/费用」附近的原文段落，便于人工对齐表格列。

输出 _scrape/fee_sections/<证书>.txt（一份公告一段）。
"""
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
FILES = ROOT / "_scrape" / "files.json"
OUTDIR = ROOT / "_scrape" / "fee_sections"


def text_of(v):
    stem = Path(v["path"]).stem
    sub = "ocr" if v.get("scanned") else "text"
    p = ROOT / "_scrape" / sub / f"{stem}.txt"
    return p.read_text(encoding="utf-8") if p.exists() else ""


def main():
    OUTDIR.mkdir(parents=True, exist_ok=True)
    files = json.loads(FILES.read_text(encoding="utf-8"))
    by_cert = {}
    for url, v in files.items():
        if v.get("error"):
            continue
        text = text_of(v)
        if not text:
            continue
        by_cert.setdefault(v["cert"], []).append((v, text))

    for cert, docs in by_cert.items():
        chunks = []
        for v, text in docs:
            hits = [m.start() for m in re.finditer(r"(收费标准|费用标准|收费明细|认定费用|考务费)", text)]
            if not hits:
                # 没有任何收费字样：取最后 1200 字（多数公告附件表在末尾）
                chunks.append(f"\n#### {v.get('org','')} | {v.get('date','')} | 无收费字样\n"
                              + text[-1200:])
                continue
            start = max(0, hits[0] - 200)
            end = min(len(text), start + 2600)
            chunks.append(f"\n#### {v.get('org','')} | {v.get('date','')} | chars {len(text)}\n"
                          + text[start:end])
        safe = re.sub(r'[\\/:*?"<>|]', "_", cert)
        (OUTDIR / f"{safe}.txt").write_text("\n".join(chunks), encoding="utf-8")

    print(f"导出 {len(by_cert)} 个证书的收费段落 → {OUTDIR}")


if __name__ == "__main__":
    main()
