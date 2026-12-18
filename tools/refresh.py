#!/usr/bin/env python3
"""
上海市职业技能提升补贴目录 —— 数据抓取 / 更新脚本

用法:
    python tools/refresh.py --url <目录公告页地址>

说明:
    目录每年换版（通常在 1 月发布、3 月起实施）。换版后：
      1. 在 rsj.sh.gov.cn 找到新的《上海市职业技能提升补贴目录（20XX年）》
         公告文章页（就业培训 → 其他文件）
      2. 把文章页地址传给本脚本
      3. 脚本自动下载 .docx 附件、解析表格、重写 data/catalog.js

    只依赖 Python 标准库，无需 pip install。
"""

import argparse
import json
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

# Windows 控制台默认 GBK，直接输出中文/符号会崩；统一改成 UTF-8
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
      "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36")


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def find_docx(html: str, base: str) -> str:
    """在公告页里找 .docx 附件链接。"""
    links = re.findall(r'href="([^"]+\.docx?)"', html, re.I)
    if not links:
        raise SystemExit("没在页面里找到 .docx 附件，请确认是目录公告页")
    href = links[0]
    if href.startswith("http"):
        return href
    return "https://rsj.sh.gov.cn" + href


def doc_title(html: str) -> str:
    m = re.search(r"<title>(.*?)</title>", html, re.S)
    return re.sub(r"<[^>]+>", "", m.group(1)).strip() if m else ""


def parse_docx(raw: bytes):
    """解析 docx 表格，返回 (meta, items)。"""
    tmp = ROOT / "_scrape" / "_refresh.docx"
    tmp.parent.mkdir(parents=True, exist_ok=True)
    tmp.write_bytes(raw)

    with zipfile.ZipFile(tmp) as z:
        xml = z.read("word/document.xml").decode("utf-8")

    def cells(row):
        out = []
        for c in re.findall(r"<w:tc[ >].*?</w:tc>", row, re.S):
            t = "".join(re.findall(r"<w:t(?:\s[^>]*)?>(.*?)</w:t>", c, re.S))
            out.append(re.sub(r"\s+", "", t))
        return out

    items, section = [], ""
    for row in re.findall(r"<w:tr[ >].*?</w:tr>", xml, re.S):
        cs = cells(row)
        if len(cs) == 2:
            section = cs[1]
            continue
        if len(cs) != 4:
            continue
        no, code, name, cat = cs
        if no == "序号" or name == "项目名称":
            continue

        cat = cat.strip()
        job_match = cat.endswith("*")
        base_cat = cat.rstrip("*")
        if base_cat not in ("A", "B", "C"):
            continue

        special = name.endswith("★")
        name = name.rstrip("★")

        if "专项职业能力" in section:
            kind = "专项"
        elif "职业资格" in section:
            kind = "资格"
        else:
            kind = "等级"

        items.append({
            "no": int(no) if no.isdigit() else no,
            "code": code,
            "name": name,
            "cat": base_cat,
            "jobMatch": job_match,
            "special": special,
            "kind": kind,
        })
    return items


ENRICHED_FIELDS = ("majors", "majorMode", "group", "groupName")


def load_existing():
    """读取当前 catalog.js 里的 meta 和 items，用于换版时保留专业/领域等增强字段。"""
    path = DATA / "catalog.js"
    if not path.exists():
        return {}, []
    text = path.read_text(encoding="utf-8")
    meta_at = text.find("window.CATALOG_META=")
    items_at = text.find("window.CATALOG=")
    if meta_at < 0 or items_at < 0:
        return {}, []
    meta_raw = text[meta_at + len("window.CATALOG_META="):items_at].strip().rstrip(";").strip()
    items_raw = text[items_at + len("window.CATALOG="):].strip().rstrip(";").strip()
    try:
        meta = json.loads(meta_raw)
    except ValueError:
        meta = {}
    try:
        items = json.loads(items_raw)
    except ValueError:
        items = []
    return meta, items


def merge_items(items: list, old_items: list):
    """按 code+name 合并旧目录里的增强字段；编码「——」时以 name 区分。"""
    by_key = {(x.get("code"), x.get("name")): x for x in old_items}
    by_name = {x.get("name"): x for x in old_items}
    missing = []
    for it in items:
        prev = by_key.get((it.get("code"), it.get("name"))) or by_name.get(it.get("name"))
        if prev:
            for k in ENRICHED_FIELDS:
                if k in prev:
                    it[k] = prev[k]
        if not it.get("majors") or not it.get("group") or not it.get("groupName"):
            missing.append(it.get("name", "?"))
    return items, missing


def write_js(meta: dict, items: list):
    DATA.mkdir(exist_ok=True)
    js = ("window.CATALOG_META="
          + json.dumps(meta, ensure_ascii=False) + ";\n")
    js += ("window.CATALOG="
           + json.dumps(items, ensure_ascii=False, indent=0) + ";\n")
    (DATA / "catalog.js").write_text(js, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True, help="目录公告文章页地址")
    ap.add_argument("--version", default="", help="目录年份，如 2027")
    args = ap.parse_args()

    print("→ 抓取公告页:", args.url)
    html = fetch(args.url).decode("utf-8", errors="ignore")

    title = doc_title(html)
    print("  标题:", title)

    docx_url = find_docx(html, args.url)
    print("→ 下载附件:", docx_url)
    raw = fetch(docx_url)
    print(f"  大小: {len(raw)} 字节")

    items = parse_docx(raw)
    if not items:
        raise SystemExit("解析结果为空，附件格式可能变了")

    # 换版时保留旧目录里的专业/领域等增强字段，以及 meta 里的专业树/职业领域表
    meta_old, items_old = load_existing()
    items, missing = merge_items(items, items_old)

    version = args.version or (re.search(r"(20\d\d)年", title).group(1)
                               if re.search(r"(20\d\d)年", title) else "")
    # 文号在正文里，不在 <title> 里。形如：沪人社职〔2026〕6号 / 沪人社规〔2025〕7号
    m_doc = re.search(r"(沪人社[一-龥]{0,2}〔\d{4}〕\s*\d+\s*号)", html)
    meta = {
        "version": version,
        "docNo": re.sub(r"\s+", "", m_doc.group(1)) if m_doc else "",
        "source": args.url,
        "count": len(items),
    }
    m_eff = re.search(r"(20\d\d)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日起", html)
    if m_eff:
        meta["effective"] = f"{m_eff.group(1)}-{int(m_eff.group(2)):02d}-{int(m_eff.group(3)):02d}"
    elif meta_old.get("effective"):
        meta["effective"] = meta_old["effective"]
    for k in ("majorTree", "jobGroups"):
        if k in meta_old:
            meta[k] = meta_old[k]

    write_js(meta, items)

    from collections import Counter
    c = Counter(i["cat"] for i in items)
    print(f"\n✓ 已写入 data/catalog.js")
    print(f"  共 {len(items)} 项：A {c['A']} / B {c['B']} / C {c['C']}")
    print(f"  技岗匹配 {sum(1 for i in items if i['jobMatch'])} 项")
    if missing:
        print(f"\n⚠ {len(missing)} 个项目没有合并到专业/领域字段，请更新 major-map.json / job-groups.json 后重跑：")
        for n in missing[:20]:
            print("   -", n)
    print("\n下一步：打开 index.html 核对，或运行 node tools/verify.js")


if __name__ == "__main__":
    sys.exit(main())
