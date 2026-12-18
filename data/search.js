/**
 * 证书名 / 编码检索
 *
 * 「已有证书」联想和结果页搜索共用这一份规则，避免两处一个按前缀、
 * 一个按包含匹配，出现「输入人力搜不到企业人力资源管理师」的情况。
 */
window.CERT_SEARCH = {
  match(item, raw){
    const q = String(raw || '').trim().toLowerCase();
    if (!q) return false;
    return item.name.toLowerCase().includes(q) ||
           String(item.code).toLowerCase().includes(q);
  },
  query(list, raw, limit = 8){
    const q = String(raw || '').trim().toLowerCase();
    if (!q) return [];
    const hits = list.filter(x => this.match(x, q));
    // 排序：名称完全一致 > 名称前缀 > 其余包含匹配（保持目录原顺序）
    const rank = x => {
      const n = x.name.toLowerCase();
      return n === q ? 0 : n.startsWith(q) ? 1 : 2;
    };
    return hits
      .map((x, i) => ({ x, i, r: rank(x) }))
      .sort((a, b) => a.r - b.r || a.i - b.i)
      .slice(0, limit)
      .map(o => o.x);
  }
};
