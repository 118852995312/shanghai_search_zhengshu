// v1 自检：只覆盖「填写信息 → 能考哪些证书」这条链路
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const sandbox = { window: {}, console };
vm.createContext(sandbox);
for (const f of ['data/catalog.js', 'data/search.js', 'data/subsidy.js', 'data/district.js', 'data/points.js', 'data/rules.js', 'data/details.js', 'data/orgs.js', 'data/providers.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
}
const { CATALOG: C, CATALOG_META: M, RULES: R, SUBSIDY: S, DISTRICTS: D, POINTS: PT,
        CERT_DETAILS: CD, ORGS: OG, PROVIDERS: PV, CERT_SEARCH: SR } = sandbox.window;

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };

console.log('\n[1] 目录数据');
ok(Array.isArray(C) && C.length === 379, `条数 = ${C.length}`);
ok(M.count === C.length, 'meta.count 一致');
ok(C.every(x => ['A','B','C'].includes(x.cat)), '分类只有 A/B/C');
ok(C.every(x => x.name && !/[★*]/.test(x.name)), '名称已清理标记');
ok(C.every(x => x.code && x.group && x.groupName), '每条都有编码与职业领域');
ok(C.every(x => Array.isArray(x.majors) && x.majors.length), '每条都有关联专业');
ok(C.filter(x => x.jobMatch).length === 38, `技岗匹配 = ${C.filter(x=>x.jobMatch).length}`);

console.log('\n[2] 等级命名');
ok(R.levelNames[5] === '五级/初级工' && R.levelNames[1] === '一级/高级技师', '等级名称正确');
ok(R.shortLevel[3] === '三级', '简称正确');

console.log('\n[3] 专业按专业类区分');
const byName = n => C.find(x => x.name === n);
const ai = byName('人工智能训练师');
const health = byName('健康照护师');
const cook = byName('中式烹调师');
ok(ai.majors.includes('统计学类'), '人工智能训练师 含统计学类');
ok(!health.majors.includes('统计学类'), '健康照护师 不含统计学类');
ok(!cook.majors.includes('计算机类'), '中式烹调师 不含计算机类');

// 复刻页面 evaluate()
function calcDistrict(item, level, ctx){
  const d = D.find(x => x.id === ctx.districtId);
  if (!d || !d.table || !level) return { amount: 0, district: d };
  const isStudent = ctx.roleId === 'student' || ctx.roleId === 'student_stay';
  const stu = (isStudent && d.studentTable) ? d.studentTable : null;
  let v = stu ? stu[item.cat]?.[level] : undefined;
  if (v == null){
    if (d.minLevel && level > d.minLevel) return { amount: 0, district: d, why: 'below' };
    v = d.table[item.cat]?.[level];
  }
  if (v == null) return { amount: 0, district: d };
  if (d.coefApplies) v = v * ctx.coef;
  return { amount: Math.round(v), district: d };
}
function levelOfferedOut(item, lv){
  const d = CD[item.name];
  return !!(d && (d.levels || []).some(x => x.level === lv && x.offered === false));
}
function evaluate(item, ctx){
  const related = !!(ctx.majorGroup && item.majors && item.majors.includes(ctx.majorGroup));
  const sameGroup = !ctx.jobGroup || item.group === ctx.jobGroup;
  const yearsUsable = sameGroup ? ctx.years : 0;
  const rec = (ctx.heldCerts || []).find(c => c.name === item.name);
  const heldUsable = rec ? rec.level : 0;
  if (item.kind !== '等级') {
    const base = S.table[item.cat]?.none;
    return { item, best: null, uni: true, eligible: [], related, sameGroup, heldUsable,
             base, amount: base ? Math.round(base * ctx.coef) : 0, district: calcDistrict(item, null, ctx) };
  }
  const eligible = [], reasons = [];
  for (const lv of [5,4,3,2,1]){
    if (heldUsable > 0 && lv >= heldUsable) continue;
    if (levelOfferedOut(item, lv)) continue;
    const r = R.check({ level: lv, held: heldUsable, years: yearsUsable, edu: ctx.edu, majorRelated: related });
    reasons.push({ lv, ...r });
    if (r.ok) eligible.push(lv);
  }
  if (!eligible.length) return null;
  const best = eligible[eligible.length-1];
  const base = S.table[item.cat][best];
  return { item, best, eligible, uni: false, reasons, related, sameGroup, heldUsable,
           base, amount: Math.round(base * ctx.coef), district: calcDistrict(item, best, ctx) };
}

const base = { edu: 'bachelor', majorGroup: '', jobGroup: '', years: 0, heldCerts: [],
               districtId: 'city', roleId: 'employed', coef: 0.8 };

console.log('\n[4] 可报等级（方向正确性）');
ok(evaluate(byName('电工'), { ...base, edu: 'junior' }).best === 5, '初中 0 年 → 只能五级');
ok(evaluate(byName('电工'), { ...base, edu: 'junior', years: 10 }).best === 3, '初中 10 年 → 三级');
ok(evaluate(ai, { ...base, edu: 'voc', majorGroup: '统计学类' }).best === 4, '中职+相关专业 → 四级');
ok(evaluate(ai, { ...base, edu: 'voc' }).best === 5, '中职+无专业 → 五级');
{
  const r = evaluate(ai, { ...base, edu: 'master', majorGroup: '统计学类' });
  ok(r.best === 3, `硕士+相关专业 → 三级 (实际 ${r.best})`);
}

console.log('\n[5] 已持证书只影响本证书');
const withHeld = { ...base, edu: 'bachelor', majorGroup: '统计学类', years: 5,
  heldCerts: [{ code: ai.code, name: '人工智能训练师', level: 3 }] };
ok(evaluate(ai, withHeld).best === 2, '已持人工智能训练师三级 → 推二级');
ok(evaluate(byName('电工'), { ...withHeld, jobGroup: '6-24' }).best === 5, '持 AI 三级不影响电工');
ok(evaluate(ai, { ...base, heldCerts: [{ code: ai.code, name: ai.name, level: 1 }] }) === null, '已持一级 → 不再推荐该证书');

console.log('\n[6] 从业年限只在同领域生效');
const sm = byName('供应链管理师');
ok(sm.group !== ai.group, '人工智能训练师与供应链管理师不同领域');
ok(evaluate(sm, { ...base, years: 5, edu: 'bachelor' }).best === 4, '不选领域 → 5 年算四级');
ok(evaluate(sm, { ...base, years: 5, edu: 'bachelor', jobGroup: '4-04' }).best === 5, '选 4-04 领域 → 供应链只到五级');
ok(evaluate(sm, { ...base, years: 5, edu: 'bachelor', jobGroup: sm.group }).best === 4, '选对领域 → 5 年仍算四级');

console.log('\n[7] 补贴金额');
const scm = byName('供应链管理师');
const rLv3 = evaluate(scm, { ...base, years: 10 });
ok(rLv3.best === 3, `供应链管理师 10 年 → 三级 (实际 ${rLv3.best})`);
ok(rLv3.base === 3250, `A类三级基准 = ${rLv3.base}`);
ok(rLv3.amount === 2600, `在职(80%) 实发 = ${rLv3.amount}`);
ok(evaluate(scm, { ...base, years: 10, coef: 1.0, roleId: 'unemployed' }).amount === 3250, '失业(100%) 实发 = 3250');

// 等级越高补贴越高（A 类）
ok(S.table.A[1] > S.table.A[3] && S.table.A[3] > S.table.A[5], 'A 类：一级 > 三级 > 五级');
ok(S.table.A[5] > S.table.B[5] && S.table.B[5] > S.table.C[5], '五级：A > B > C');

// 身份档位已拆分：灵活就业 / 本市户籍失业 分开
ok(S.identity.some(i => i.id === 'flexible' && i.coef === 1.0), '灵活就业 100%');
ok(S.identity.some(i => i.id === 'unemployed' && i.coef === 1.0), '本市户籍失业 100%');
ok(S.identity.some(i => i.id === 'unemployed_job' && i.coef === 1.2), '失业后重新就业 120%');
ok(!S.identity.some(i => i.id === 'unemployed' && /灵活就业/.test(i.label)), '失业与灵活就业已拆分');
ok(S.identity.every(i => i.detail && i.detail.length > 10), '每个身份都有提示文案');

console.log('\n[8] 区级补贴叠加');
const pdx = evaluate(scm, { ...base, years: 10, districtId: 'pudong' });
ok(pdx.district.amount === 800, `浦东 A类三级 800（固定） = ${pdx.district.amount}`);
ok(pdx.amount + pdx.district.amount === 3400, `合计 = ${pdx.amount + pdx.district.amount}`);
ok(evaluate(scm, { ...base, districtId: 'pudong' }).district.amount === 400, '浦东 五级 400');
ok(evaluate(byName('人工智能训练师'), { ...withHeld, districtId: 'pudong' }).district.amount === 1000, '浦东 人工智能训练师二级 1000');
ok(evaluate(scm, { ...base, years: 10, districtId: 'minhang' }).district.amount === 1000, '闵行 三级 1000（不乘系数）');
ok(evaluate(scm, { ...base, years: 10, districtId: 'songjiang' }).district.amount === 2000, '松江 A类三级 2000');
ok(evaluate(scm, { ...base, years: 10, districtId: 'baoshan' }).district.amount === 1000, '宝山 高级工 1000（不乘系数）');
ok(evaluate(scm, { ...base, districtId: 'baoshan' }).district.amount === 0, '宝山 五级无区补');
ok(evaluate(scm, { ...base, years: 10, districtId: 'baoshan', coef: 1.0, roleId: 'unemployed' }).district.amount === 1000, '宝山为固定额，不随身份系数变化');
ok(evaluate(byName('人工智能数据标注'), { ...base, districtId: 'pudong' }).district.amount === 0, '专项（不分等级）无区补');

console.log('\n[9] 不分等级项目');
const spec = evaluate(byName('人工智能数据标注'), base);
ok(spec && spec.uni === true, '专项职业能力证书 不分等级');
ok(spec.base === 1000, `A类不分等级基准 = ${spec.base}`);
ok(spec.amount === 800, `在职 80% 实发 = ${spec.amount}`);

console.log('\n[10] 居住证积分');
ok(PT.skill[5] === 15 && PT.skill[4] === 30 && PT.skill[3] === 60 && PT.skill[2] === 100 && PT.skill[1] === 140,
   '技能等级积分 15/30/60/100/140');
ok(PT.edu.bachelor === 60 && PT.edu.college === 50 && PT.edu.master === 100, '学历积分 大专50/本科60/硕士100');
ok(PT.edu.junior === 0 && PT.edu.voc === 0, '高中及以下不计分');

const incOf = (best, edu) => Math.max(0, (PT.skill[best] || 0) - (PT.edu[edu] || 0));
ok(incOf(3, 'bachelor') === 0, '本科 + 三级 → 无增量（60 vs 60）');
ok(incOf(2, 'bachelor') === 40, '本科 + 二级 → +40（100 vs 60）');
ok(incOf(1, 'bachelor') === 80, '本科 + 一级 → +80（140 vs 60）');
ok(incOf(3, 'college') === 10, '大专 + 三级 → +10（60 vs 50）');
ok(incOf(2, 'master') === 0, '硕士 + 二级 → 无增量（100 vs 100）');
ok(incOf(1, 'master') === 40, '硕士 + 一级 → +40（140 vs 100）');
ok(incOf(5, 'voc') === 15, '中职 + 五级 → +15（15 vs 0）');

// 专项/不分等级不计技能积分
const specPts = evaluate(byName('人工智能数据标注'), base).uni ? 0 : PT.skill[3];
ok(specPts === 0, '专项职业能力证书 不计技能等级积分');

console.log('\n[11] 排序：职业方向 → 专业对口 → 金额高 → 等级高');
const total = r => (r.amount || 0) + (r.district?.amount || 0);
function sortSmart(rows){
  const score = r => (r.sameGroup ? 2 : 0) + (r.related ? 1 : 0);
  return [...rows].sort((a, b) => {
    const sa = score(a), sb = score(b);
    if (sa !== sb) return sb - sa;
    const ta = total(a), tb = total(b);
    if (ta !== tb) return tb - ta;
    const la = a.best ?? 9, lb = b.best ?? 9;
    if (la !== lb) return la - lb;
    return a.item.name.localeCompare(b.item.name, 'zh');
  });
}

const rows = C.map(it => evaluate(it, { ...base, majorGroup: '统计学类' })).filter(Boolean);
const sorted = sortSmart(rows);
const lastRelated = sorted.map(r => r.related).lastIndexOf(true);
const firstUnrelated = sorted.findIndex(r => !r.related);
ok(lastRelated < firstUnrelated, '专业对口的项目全部排在前面');

// 相关块内部，金额单调不增
const relBlock = sorted.filter(r => r.related).map(total);
ok(relBlock.every((v, i) => i === 0 || relBlock[i-1] >= v), `对口块内金额递减（首 ${relBlock[0]}，末 ${relBlock[relBlock.length-1]}）`);

// 金额相同时，等级更高（序号更小）排前
const sameMoney = sorted.filter(r => r.related && total(r) === relBlock[0]);
ok(sameMoney.length <= 1 || sameMoney.every((r, i) => i === 0 || (sameMoney[i-1].best ?? 9) <= (r.best ?? 9)),
   '金额相同的，等级高的排前');

// 未选专业时退化：全部 related=false，按金额排
const rowsNoMajor = C.map(it => evaluate(it, base)).filter(Boolean);
const sortedNoMajor = sortSmart(rowsNoMajor);
const moneyNoMajor = sortedNoMajor.map(total);
ok(moneyNoMajor.every((v, i) => i === 0 || moneyNoMajor[i-1] >= v), '未选专业时按金额递减');

// 职业方向同领域优先于金额/名称
const adminCtx = { ...base, majorGroup: '经济学类', jobGroup: '3-01' };
const adminRows = C.map(it => evaluate(it, adminCtx)).filter(Boolean);
const adminSorted = sortSmart(adminRows);
const adminTop = adminSorted[0];
ok(adminTop && (adminTop.item.name === '政务服务办事员' || adminTop.item.name === '退役军人事务员'),
   `同领域证书排第一：${adminTop && adminTop.item.name}`);
ok(adminTop && adminTop.sameGroup && adminTop.item.group === '3-01', '第一项与职业方向同领域');
const semi = adminRows.find(r => r.item.name.includes('半导体'));
ok(semi && !semi.sameGroup && !semi.related, '半导体 非对口');
ok(adminSorted.indexOf(adminTop) < adminSorted.indexOf(semi), '同领域排在非对口之前');

console.log('\n[12] 详情与机构数据');
ok(CD && Object.keys(CD).length > 0, '有证书详情数据');
ok(Object.keys(CD).every(n => C.some(x => x.name === n)), '详情 key 都能在目录中找到');
const aiD = CD['人工智能训练师'];
ok(!!aiD, '人工智能训练师有详情');
ok(!!aiD && aiD.trainingRequired === false, '人工智能训练师不要求培训');
ok(!!aiD && aiD.selfRegister === true, '人工智能训练师明确支持个人申报');
ok(CD['企业人力资源管理师'] && CD['企业人力资源管理师'].selfRegister === true, '企业人力资源管理师支持个人申报');
ok(CD['职业培训师'] && CD['职业培训师'].selfRegister === true, '职业培训师支持个人申报');
const feeTotal = (cert, lv) => {
  const l = ((CD[cert] || {}).levels || []).find(x => x.level === lv);
  if (!l || !l.fee) return 0;
  return l.fee.total != null ? l.fee.total : (l.fee.theory || 0) + (l.fee.practice || 0) + (l.fee.review || 0);
};
ok(feeTotal('人工智能训练师', 5) === 300, `人工智能训练师五级 = ${feeTotal('人工智能训练师', 5)}`);
ok(feeTotal('人工智能训练师', 4) === 400, `人工智能训练师四级 = ${feeTotal('人工智能训练师', 4)}`);
ok(feeTotal('人工智能训练师', 3) === 500, `人工智能训练师三级 = ${feeTotal('人工智能训练师', 3)}`);
ok(feeTotal('企业人力资源管理师', 2) === 1250, '企业人力资源管理师二级 = 1250（含综合评审）');
ok(feeTotal('职业培训师', 1) === 1550, '职业培训师一级 = 1550');
ok(feeTotal('钟表维修工', 3) === 800, '钟表维修工三级 = 800');
ok(feeTotal('计算机程序设计员', 3) === 400, '计算机程序设计员三级 = 400');
ok(feeTotal('供应链管理师', 3) === 550, '供应链管理师三级 = 550');
ok(feeTotal('保育师', 4) === 450, '保育师四级 = 450');
ok(Object.keys(CD).length >= 10, `详情条目 ${Object.keys(CD).length} 个`);
const aiProvs = (PV && PV['人工智能训练师']) || [];
ok(aiProvs.length >= 3, `人工智能训练师收录 ${aiProvs.length} 家评价机构`);
ok(aiProvs.some(p => p.org === '上海市人工智能行业协会' && !!OG[p.org]), '协会报名点在通讯录中');
ok(OG && Object.keys(OG).length >= 6, `机构通讯录 ${OG ? Object.keys(OG).length : 0} 条`);

console.log('\n[13] 证书名联想（名称/编码包含匹配）');
ok(!!SR, '存在 CERT_SEARCH');
ok(SR.query(C, '人力').some(x => x.name === '企业人力资源管理师'), '输入「人力」能匹配企业人力资源管理师');
ok(SR.query(C, '人力').length === 1, `「人力」匹配 ${SR.query(C, '人力').length} 条`);
ok(SR.query(C, '人工智能').length === 3, `「人工智能」匹配 ${SR.query(C, '人工智能').length} 条`);
ok(SR.query(C, '4-04-05-05').some(x => x.name === '人工智能训练师'), '按编码能匹配');
ok(SR.match(C.find(x => x.name === '人工智能训练师'), '智能') === true, '名称中间片段可匹配');
ok(SR.query(C, '').length === 0, '空输入返回空数组');
ok(SR.query(C, '   ').length === 0, '纯空格返回空数组');
ok(SR.query(C, '不存在的证书名').length === 0, '无结果返回空数组');
ok(SR.query(C, '人力', 1).length === 1, 'limit 生效');
ok(SR.query(C, '操作工', 3)[0].name === '操作工', '完全同名排最前（操作工）');
ok(SR.query(C, '计算机', 5)[0].name.startsWith('计算机'), '名称前缀优先于中间包含（计算机）');
ok(SR.query(C, '护理', 4).some(x => x.name === '养老护理员'), '护理类查询保留包含匹配');

console.log('\n[14] 编码「——」不串号');
const x95 = byName('X系列产品装调试验工');
const x96 = byName('航天电池生产工');
const x97 = byName('航天部组件加工检测工');
const held95 = [{ code: '——', name: 'X系列产品装调试验工', level: 5 }];
ok(evaluate(x96, { ...base, heldCerts: held95 }).best === 5, '持 X系列 五级不影响 航天电池生产工');
ok(evaluate(x97, { ...base, heldCerts: held95 }).best === 5, '持 X系列 五级不影响 航天部组件加工检测工');
ok(evaluate(x95, { ...base, heldCerts: held95 }) === null, 'X系列 自身已持五级且无更高条件 → 不再推荐');

console.log('\n[15] 闵行毕业学年学生区补');
const bx = byName('保育师');
const stu4 = evaluate(bx, { ...base, edu: 'voc', majorGroup: '护理学类', roleId: 'student', coef: 0.8, districtId: 'minhang' });
ok(stu4.best === 4, `保育师 中职+相关专业 → 四级（实际 ${stu4.best}）`);
ok(stu4.district.amount === 500, `闵行学生四级区补 = ${stu4.district.amount}`);
const emp4 = evaluate(bx, { ...base, edu: 'voc', majorGroup: '护理学类', districtId: 'minhang' });
ok(emp4.best === 4, '在职同样可报四级');
ok(emp4.district.amount === 0, '闵行在职四级无区补');
const stu3 = evaluate(bx, { ...base, edu: 'bachelor', majorGroup: '护理学类', roleId: 'student', coef: 0.8, districtId: 'minhang' });
ok(stu3.best === 3, `保育师 本科+相关专业 → 三级（实际 ${stu3.best}）`);
ok(stu3.district.amount === 1000, `闵行学生三级区补 = ${stu3.district.amount}`);

console.log('\n[16] 详情标注未开考的等级不推荐');
const hr = byName('企业人力资源管理师');
ok(evaluate(hr, { ...base }) === null, '企业人力资源管理师 新人不再被推荐五级');
ok(evaluate(hr, { ...base, years: 10 }).best === 3, '企业人力资源管理师 10 年 → 三级');
const hrHeld = evaluate(hr, { ...base, years: 5, heldCerts: [{ code: hr.code, name: hr.name, level: 3 }] });
ok(hrHeld === null, '企业人力资源管理师 已持三级+5年，二级未开考 → 不推荐');
const zpx = byName('职业培训师');
ok(evaluate(zpx, { ...base }) === null, '职业培训师 新人不再被推荐五级');
ok(evaluate(zpx, { ...base, majorGroup: '统计学类' }).best === 3, '职业培训师 相关专业本科 → 三级');
const cp = byName('计算机程序设计员');
ok(evaluate(cp, { ...base }).best === 5, '仅收录三级费用的证书仍按通用规则推荐五级');

console.log(`\n结果：${fail === 0 ? '全部通过' : fail + ' 项失败'}`);
process.exit(fail ? 1 : 0);
