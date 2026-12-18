#!/usr/bin/env python3
"""并行 OCR：多进程分摊扫描件识别。

用法: python tools/ocr_parallel.py [workers]
每个进程独立初始化 RapidOCR；已存在非空结果的文件自动跳过。
"""
import json
import os
import sys
from multiprocessing import Pool
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
OCR_DIR = ROOT / "_scrape" / "ocr"
FILES = ROOT / "_scrape" / "files.json"
MAX_PAGES = 14
DPI = 200

_engine = None


def init_worker():
    global _engine
    from rapidocr_onnxruntime import RapidOCR
    _engine = RapidOCR()


def ocr_one(item):
    cert, path, out_path, idx, total = item
    import pypdfium2 as pdfium
    try:
        doc = pdfium.PdfDocument(str(path))
        pages = []
        for i in range(min(len(doc), MAX_PAGES)):
            img = doc[i].render(scale=DPI / 72).to_numpy()
            result, _ = _engine(img)
            if not result:
                continue
            rows = []
            for box, text, score in result:
                ys = [p[1] for p in box]
                xs = [p[0] for p in box]
                rows.append((min(ys), min(xs), text))
            rows.sort(key=lambda r: (round(r[0] / 12), r[1]))
            pages.append("\n".join(t for *_, t in rows))
        text = "\n\n".join(pages)
        Path(out_path).write_text(text, encoding="utf-8")
        return f"[{idx}/{total}] {cert} → {len(text)} 字"
    except Exception as e:  # noqa: BLE001
        Path(out_path).write_text(f"OCR_ERROR: {e}", encoding="utf-8")
        return f"[{idx}/{total}] {cert} ✗ {e}"


def main():
    workers = int(sys.argv[1]) if len(sys.argv) > 1 else max(1, (os.cpu_count() or 4) // 2)
    OCR_DIR.mkdir(parents=True, exist_ok=True)
    files = json.loads(FILES.read_text(encoding="utf-8"))
    todo = []
    for url, v in files.items():
        if not v.get("scanned") or v.get("error"):
            continue
        out = OCR_DIR / f"{Path(v['path']).stem}.txt"
        if out.exists() and out.stat().st_size > 20:
            continue
        todo.append((v["cert"], str(ROOT / v["path"]), str(out)))
    total = len(todo)
    print(f"待 OCR {total} 份，{workers} 进程", flush=True)
    jobs = [(c, p, o, i, total) for i, (c, p, o) in enumerate(todo, 1)]
    with Pool(workers, initializer=init_worker) as pool:
        for msg in pool.imap_unordered(ocr_one, jobs, chunksize=1):
            print(msg, flush=True)
    print("OCR 完成", flush=True)


if __name__ == "__main__":
    main()
