#!/usr/bin/env python3
"""从已抽取的公告文本（文字层 + OCR）里挖出结构化线索，按证书汇总。

输出 _scrape/digest.txt，供人工核对后写入 data/details.js。
只做「摘录 + 候选行」，不做判断；数字一律以原文为准。
"""
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
FILES = ROOT / "_scrape" / "files.json"
OUT = ROOT / "_scrape" / "digest.txt"

LEVEL_RE = re.compile(r"(五级|四级|三级|二级|一级|初级工|中级工|高级工|技师|高级技师)")
FEE_HINT = re.compile(r"(收费|标准|费用|考务费|认定费)")


def text_of(v):
    stem = Path(v["path"]).stem
    if v.get("scanned"):
        p = ROOT / "_scrape" / "ocr" / f"{stem}.txt"
    else:
        p = ROOT / "_scrape" / "text" / f"{stem}.txt"
    if not p.exists():
        return ""
    return p.read_text(encoding="utf-8")


def norm(line):
    return re.sub(r"[ \t　]+", " ", line).strip()


def fee_lines(text):
    """费用相关行：带等级 + 数字；优先取「收费/标准」附近的段落。"""
    lines = [norm(x) for x in text.splitlines() if x.strip()]
    hits = []
    for i, ln in enumerate(lines):
        if not LEVEL_RE.search(ln):
            continue
        nums = re.findall(r"\d{2,5}", ln)
        if not nums:
            continue
        window = " ".join(lines[max(0, i - 30):i + 1])
        score = 1 + (2 if FEE_HINT.search(ln) else 0) + (2 if "元" in ln else 0)
        if re.search(r"(收费标准|费用标准)", window):
            score += 2
        hits.append((score, ln))
    hits.sort(key=lambda x: -x[0])
    out, seen = [], set()
    for _, ln in hits:
        if ln not in seen:
            seen.add(ln)
            out.append(ln)
        if len(out) >= 10:
            break
    return out


def level_declaration(text, cert):
    """找「证书：五、四、三级」这类等级声明。"""
    cands = []
    for ln in text.splitlines():
        ln = norm(ln)
        if cert and cert in ln and LEVEL_RE.search(ln) and len(ln) < 80:
            cands.append(ln)
    if not cands:
        for ln in text.splitlines():
            ln = norm(ln)
            if LEVEL_RE.search(ln) and ("职业" in ln or "项目" in ln) and len(ln) < 80:
                cands.append(ln)
    return cands[:3]


def addr_lines(text):
    out = []
    for ln in text.splitlines():
        ln = norm(ln)
        if re.search(r"(受理地址|报名地址|受理窗口|业务受理|报名点|联系地址)", ln) and len(ln) < 120:
            out.append(ln)
    return out[:4]


def phone_lines(text):
    out = []
    for ln in text.splitlines():
        ln = norm(ln)
        if re.search(r"(咨询电话|业务咨询|联系电话|电话)", ln) and re.search(r"\d{2,4}-?\d{6,8}", ln):
            out.append(ln)
    return out[:3]


def apply_lines(text):
    out = []
    for ln in text.splitlines():
        ln = norm(ln)
        if re.search(r"(个人申报|团体申报)", ln) and len(ln) < 140:
            out.append(ln)
    return out[:4]


def main():
    files = json.loads(FILES.read_text(encoding="utf-8"))
    by_cert = {}
    for url, v in files.items():
        if v.get("error"):
            continue
        text = text_of(v)
        if not text:
            continue
        cert = v["cert"]
        by_cert.setdefault(cert, []).append({
            "org": v.get("org", ""),
            "date": v.get("date", ""),
            "url": url,
            "scanned": bool(v.get("scanned")),
            "chars": len(text),
            "levels": level_declaration(text, cert),
            "fees": fee_lines(text),
            "addr": addr_lines(text),
            "phone": phone_lines(text),
            "apply": apply_lines(text),
        })

    lines = []
    for cert in sorted(by_cert):
        lines.append(f"\n{'='*70}\n### {cert}  （{len(by_cert[cert])} 份公告）")
        for a in by_cert[cert]:
            src = "OCR" if a["scanned"] else "文本"
            lines.append(f"\n-- {a['org']} | {a['date']} | {src} | {a['chars']}字 | {a['url']}")
            for tag, key in (("等级", "levels"), ("费用", "fees"), ("地址", "addr"),
                             ("电话", "phone"), ("申报", "apply")):
                for x in a[key]:
                    lines.append(f"   [{tag}] {x}")
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"证书 {len(by_cert)} 个，公告 {sum(len(v) for v in by_cert.values())} 份 → {OUT}")
    print(f"体积 {OUT.stat().st_size/1024:.0f} KB")


if __name__ == "__main__":
    main()
