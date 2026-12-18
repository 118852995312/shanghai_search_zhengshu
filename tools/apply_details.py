#!/usr/bin/env python3
"""把 _scrape/entries.json 里的核实条目合并进 data/details.js。

可重复运行：自动追加段以固定标记开头，重跑会整体替换该段，不动原有手工条目。
"""
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
DETAILS = ROOT / "data" / "details.js"
ENTRIES = ROOT / "_scrape" / "entries.json"
MARKER = "  /* ==== 以下条目根据评价机构公告补充（由 tools/apply_details.py 维护）==== */"


def jstr(s):
    return json.dumps(s, ensure_ascii=False)


def b(v):
    return "true" if v else "false"


def fmt_entry(name, e):
    lines = [f'  {jstr(name)}: {{']
    lines.append(f'    intro: {jstr(e["intro"])},')
    if "desc" in e:
        lines.append(f'    desc: {jstr(e["desc"])},')
    lines.append("    levels: [")
    for lv in e["levels"]:
        lvl = lv["level"]
        lvl_s = jstr(lvl) if isinstance(lvl, str) else str(lvl)
        parts = [f"level: {lvl_s}", f'offered: {b(lv["offered"])}']
        if "fee" in lv:
            fp = ", ".join(f"{k}: {v}" for k, v in lv["fee"].items())
            parts.append(f"fee: {{ {fp} }}")
        if "note" in lv:
            parts.append(f'note: {jstr(lv["note"])}')
        lines.append("      { " + ", ".join(parts) + " },")
    lines.append("    ],")
    if "feeNote" in e:
        lines.append(f'    feeNote: {jstr(e["feeNote"])},')
    if "trainingRequired" in e:
        lines.append(f'    trainingRequired: {b(e["trainingRequired"])},')
    if "selfRegister" in e:
        lines.append(f'    selfRegister: {b(e["selfRegister"])},')
    if "applyNote" in e:
        lines.append(f'    applyNote: {jstr(e["applyNote"])}')
    # 去掉最后一个字段后的逗号
    if lines[-1].endswith(","):
        lines[-1] = lines[-1][:-1]
    lines.append("  }")
    return "\n".join(lines)


def main():
    text = DETAILS.read_text(encoding="utf-8")
    entries = json.loads(ENTRIES.read_text(encoding="utf-8"))

    # 1) 去掉旧的自动追加段
    idx = text.find(MARKER)
    if idx >= 0:
        head = text[:idx].rstrip()
        if head.endswith(","):
            head = head[:-1].rstrip()
    else:
        tail = text.rstrip()
        assert tail.endswith("};"), "details.js 结尾格式意外"
        head = tail[:-2].rstrip()

    # 2) 已有手工条目（按名称），用于去重检查
    existing = set(re.findall(r'^\s{2}"([^"]+)":\s*\{', head, re.M))
    dup = [k for k in entries if k in existing]
    if dup:
        raise SystemExit(f"以下名称已存在手工条目，跳过自动追加: {dup}")

    names = list(entries.keys())
    blocks = [fmt_entry(n, entries[n]) for n in names]
    body = ",\n\n".join(blocks)
    out = head + ",\n\n" + MARKER + "\n" + body + "\n};\n"
    DETAILS.write_text(out, encoding="utf-8")
    print(f"已合并 {len(names)} 条 → data/details.js（原有手工条目 {len(existing)} 条）")


if __name__ == "__main__":
    main()
