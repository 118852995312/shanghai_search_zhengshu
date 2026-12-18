#!/usr/bin/env python3
"""对扫描件 PDF 做 OCR：pypdfium2 渲染页面 → RapidOCR 识别 → 存 _scrape/ocr/。

只处理 files.json 里标记为 scanned 的附件；结果按附件缓存，可重复运行。
"""
import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
OCR_DIR = ROOT / "_scrape" / "ocr"
FILES = ROOT / "_scrape" / "files.json"
MAX_PAGES = 14


def ocr_pdf(engine, path: Path, max_pages=MAX_PAGES):
    import pypdfium2 as pdfium

    doc = pdfium.PdfDocument(str(path))
    texts = []
    for i in range(min(len(doc), max_pages)):
        page = doc[i]
        bitmap = page.render(scale=220 / 72)  # ~220 dpi
        img = bitmap.to_numpy()
        result, _ = engine(img)
        if not result:
            continue
        # result: [[box, text, score], ...]，按 y 再按 x 排序拼装
        rows = []
        for box, text, score in result:
            ys = [p[1] for p in box]
            xs = [p[0] for p in box]
            rows.append((min(ys), min(xs), text))
        rows.sort(key=lambda r: (round(r[0] / 12), r[1]))
        texts.append("\n".join(t for *_, t in rows))
    return "\n\n".join(texts)


def main():
    from rapidocr_onnxruntime import RapidOCR

    OCR_DIR.mkdir(parents=True, exist_ok=True)
    files = json.loads(FILES.read_text(encoding="utf-8"))
    todo = []
    for url, v in files.items():
        if not v.get("scanned") or v.get("error"):
            continue
        stem = Path(v["path"]).stem
        out = OCR_DIR / f"{stem}.txt"
        if out.exists() and out.stat().st_size > 0:
            continue
        todo.append((v["cert"], Path(ROOT / v["path"]), out))

    print(f"待 OCR {len(todo)} 份", flush=True)
    engine = RapidOCR()
    for n, (cert, pdf, out) in enumerate(todo, 1):
        try:
            text = ocr_pdf(engine, pdf)
            out.write_text(text, encoding="utf-8")
            print(f"[{n}/{len(todo)}] {cert} → {len(text)} 字", flush=True)
        except Exception as e:  # noqa: BLE001
            print(f"[{n}/{len(todo)}] {cert} ✗ {e}", flush=True)
            out.write_text(f"OCR_ERROR: {e}", encoding="utf-8")

    print("OCR 完成", flush=True)


if __name__ == "__main__":
    main()
