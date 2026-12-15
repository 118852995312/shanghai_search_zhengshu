/**
 * 报考资格规则
 *
 * 说明：各职业的申报条件以《国家职业技能标准》为准，不同职业在"年限"上有差异。
 * 这里实现的是通用框架（多数职业适用），并在 UI 上明确提示"以评价机构审核为准"。
 *
 * 重要：等级编号是反的 —— 5=五级/初级工（最低），1=一级/高级技师（最高）。
 * 「已持X级或更高」= held > 0 && held <= X。
 */
window.RULES = {
  /** 等级编号：5=五级(最低) … 1=一级(最高) */
  levelNames: {
    5: '五级/初级工', 4: '四级/中级工', 3: '三级/高级工', 2: '二级/技师', 1: '一级/高级技师'
  },
  shortLevel: { 5: '五级', 4: '四级', 3: '三级', 2: '二级', 1: '一级' },

  eduRank: { junior: 0, high: 1, voc: 2, college: 3, bachelor: 4, master: 5 },
  eduLabel: {
    junior: '初中及以下', high: '高中', voc: '中职 / 技校',
    college: '大专 / 高职', bachelor: '本科', master: '硕士及以上'
  },

  check(ctx) {
    const { level, held, years, edu, majorRelated } = ctx;
    const R = this.eduRank;
    // 已持 level 级或更高（等级数值更小）
    const hasAtLeast = (lv) => held > 0 && held <= lv;

    if (level === 5) {
      return { ok: true, reason: '五级/初级工一般不设前置条件，年满16周岁即可申报' };
    }

    if (level === 4) {
      if (hasAtLeast(5) && years >= 3) return { ok: true, reason: `已持五级、从业${years}年，满足逐级申报` };
      if (years >= 5) return { ok: true, reason: `累计从业${years}年，满足直接申报条件` };
      if (majorRelated && R[edu] >= R.voc) return { ok: true, reason: '相关专业中职/技校及以上学历，可申报四级' };
      return { ok: false, reason: '不满足四级条件', gap: '需：持五级后从业满3年，或累计从业满5年，或相关专业中职及以上学历' };
    }

    if (level === 3) {
      if (hasAtLeast(4) && years >= 4) return { ok: true, reason: `已持四级、从业${years}年` };
      if (years >= 10) return { ok: true, reason: `累计从业${years}年，满足三级直接申报` };
      if (majorRelated && R[edu] >= R.bachelor) return { ok: true, reason: '相关专业本科及以上，可申报三级' };
      if (majorRelated && R[edu] >= R.college && hasAtLeast(4) && years >= 2) return { ok: true, reason: '相关专业大专 + 持四级满2年' };
      return { ok: false, reason: '不满足三级条件', gap: '需：持四级后从业满4年，或累计从业满10年，或相关专业本科及以上，或相关专业大专+四级满2年' };
    }

    if (level === 2) {
      if (hasAtLeast(3) && years >= 4) return { ok: true, reason: `已持三级、从业${years}年` };
      if (majorRelated && R[edu] >= R.bachelor && hasAtLeast(3) && years >= 2) return { ok: true, reason: '相关专业本科 + 持三级满2年' };
      return { ok: false, reason: '不满足二级条件', gap: '需：持三级后从业满4年（相关专业本科可减至2年）' };
    }

    if (level === 1) {
      if (hasAtLeast(2) && years >= 4) return { ok: true, reason: `已持二级、从业${years}年` };
      return { ok: false, reason: '不满足一级条件', gap: '需：持二级后从业满4年' };
    }
    return { ok: false, reason: '未知等级' };
  },

  overrides: {}
};
