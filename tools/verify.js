// 校验：加载数据 + 复算页面逻辑，检查输出是否合理
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const sandbox = { window: {}, console };
vm.createContext(sandbox);
for (const f of ['data/catalog.js', 'data/subsidy.js', 'data/rules.js', 'data/district.js', 'data/providers.js', 'data/guide.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
}
const { CATALOG: C, CATALOG_META: M, SUBSIDY: S, RULES: R, DISTRICTS: D,
        PROVIDERS: P, PROVIDERS_META: PM, APPLY_GUIDE: G } = sandbox.window;

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };

console.log('\n[1] 数据完整性');
ok(Array.isArray(C) && C.length > 300, `目录条数 = ${C.length}`);
ok(M.count === C.length, `meta.count 与数组一致 (${M.count})`);
ok(C.every(x => ['A','B','C'].includes(x.cat)), '分类只含 A/B/C');
ok(C.every(x => x.name && x.name.length > 0), '每条都有名称');
ok(C.every(x => !/[★*]/.test(x.name)), '名称中已剥离 ★/* 标记');
ok(C.every(x => Array.isArray(x.majors) && x.majors.length > 0), '每条都有相关专业');
const ALL_MAJORS = M.majorTree.flatMap(g => g.classes);
ok(C.every(x => x.majors.every(m => ALL_MAJORS.includes(m))), `专业取值都在 ${ALL_MAJORS.length} 个专业类内`);
ok(C.filter(x => x.jobMatch).length === 38, `技岗匹配项目 = ${C.filter(x=>x.jobMatch).length}`);

console.log('\n[2] 专业只到专业类这一级，能区分统计学类 vs 数学类');
const byName = n => C.find(x => x.name === n);
const ai = byName('人工智能训练师');
const cook = byName('中式烹调师');
const nurse = byName('养老护理员');
const health = byName('健康照护师');
ok(ai && ai.majors.includes('统计学类'), `人工智能训练师 含统计学类 → ${ai?.majors}`);
ok(ai && ai.majors.includes('计算机类'), '人工智能训练师 含计算机类');
ok(!health.majors.includes('统计学类'), `健康照护师 不含统计学类 → ${health?.majors}`);
ok(!health.majors.includes('数学类'), '健康照护师 不含数学类（修复误判）');
ok(health.majors.includes('护理学类'), '健康照护师 含护理学类');
ok(!cook.majors.includes('计算机类'), `中式烹调师 不含计算机类 → ${cook?.majors}`);
ok(nurse.majors.includes('护理学类'), `养老护理员 含护理学类 → ${nurse?.majors}`);
ok(new Set(C.map(x => x.majors.join('+'))).size >= 10, `共 ${new Set(C.map(x=>x.majors.join('+'))).size} 种专业组合`);

console.log('\n[3] 补贴表');
ok(S.table.A[1] === 4550 && S.table.B[1] === 3700 && S.table.C[1] === 1500, '一级金额 A/B/C = 4550/3700/1500');
ok(S.table.A[5] > S.table.B[5] && S.table.B[5] > S.table.C[5], '同级金额 A > B > C');

console.log('\n[4] 区补数据');
const pd = D.find(d => d.id === 'pudong'), mh = D.find(d => d.id === 'minhang'), sj = D.find(d => d.id === 'songjiang');
ok(pd && pd.table.A[1] === 4550, '浦东 A类一级区补 4550');
ok(pd && pd.table.A[5] === undefined && pd.minLevel === 4, '浦东 无五级区补，最低四级');
ok(mh && mh.table.A[3] === 1000 && mh.minLevel === 3, '闵行 三级 1000，最低三级');
ok(sj && sj.table.A[3] === 2000 && sj.table.C[3] === 1000, '松江 A类三级2000 / C类三级1000');
ok(pd.coefApplies === true && mh.coefApplies === false, '浦东区补乘系数，闵行不乘');

console.log('\n[5] 匹配逻辑');
function calcDistrict(item, level, ctx){
  const d = D.find(x => x.id === ctx.districtId);
  if (!d || !d.table || !level) return { amount: 0, district: d };
  if (d.minLevel && level > d.minLevel) return { amount: 0, district: d, why: 'below' };   // 等级数值越大级别越低
  const isStudent = ctx.roleId === 'student' || ctx.roleId === 'student_stay';
  const tbl = (isStudent && d.studentTable) ? d.studentTable : d.table;
  let v = tbl[item.cat]?.[level];
  if (v == null) return { amount: 0, district: d };
  if (d.coefApplies) v = v * ctx.coef;
  return { amount: Math.round(v), district: d };
}
function evalItem(item, ctx) {
  const related = !!(ctx.majorGroup && item.majors.includes(ctx.majorGroup));
  const sameGroup = !ctx.jobGroup || item.group === ctx.jobGroup;
  const yearsUsable = sameGroup ? ctx.years : 0;
  // 已持等级：只认这本证书本身的等级
  const rec = (ctx.heldCerts || []).find(c => c.code === item.code);
  const heldUsable = rec ? rec.level : 0;
  if (item.kind !== '等级') {
    const base = S.table[item.cat]?.none;
    if (!base) return null;
    return { amount: Math.round(base * ctx.coef), base, best: null, uni: true, eligible: [], related, sameGroup, district: calcDistrict(item, null, ctx) };
  }
  const eligible = [];
  for (const lv of [5,4,3,2,1]) {
    if (heldUsable > 0 && lv >= heldUsable) continue;   // 只能申报更高等级（序号更小）
    const r = R.check({ level: lv, held: heldUsable, years: yearsUsable, edu: ctx.edu, majorRelated: related });
    if (r.ok && S.table[item.cat]?.[lv] != null) eligible.push(lv);
  }
  if (!eligible.length) return null;
  const best = eligible[eligible.length - 1];   // 取等级最高者（序号最小）
  return { amount: Math.round(S.table[item.cat][best] * ctx.coef), base: S.table[item.cat][best], best, uni: false, eligible, related, sameGroup, district: calcDistrict(item, best, ctx) };
}

const base = { heldCerts: [], years: 0, edu: 'bachelor', majorGroup: '', jobGroup: '', districtId: 'city', coef: 0.8, roleId: 'employed' };
for (const s of [
  { name: '应届本科·无证书·在职', ctx: { ...base } },
  { name: '无学历·从业10年·失业', ctx: { ...base, edu: 'junior', years: 10, coef: 1.0, roleId: 'unemployed' } },
  { name: '中职·统计学类·从业0年', ctx: { ...base, edu: 'voc', majorGroup: '统计学类' } },
]) {
  const rows = C.map(it => evalItem(it, s.ctx)).filter(Boolean);
  const max = rows.reduce((m, r) => Math.max(m, r.amount), 0);
  console.log(`  · ${s.name}: 可报 ${rows.length} 项, 市级最高 ¥${max}`);
  ok(rows.length > 0, `    ${s.name} 有结果`);
}

console.log('\n[6] 专业减免只对口证书生效');
const p = byName('计算机程序设计员'), k = byName('中式烹调师');
ok(evalItem(p, {...base, edu:'voc', majorGroup:'统计学类'})?.best === 4, '中职+统计学类 → 程序设计员可报四级');
ok(evalItem(p, {...base, edu:'voc', majorGroup:''})?.best === 5, '中职+无专业 → 程序设计员只到五级');
ok(evalItem(k, {...base, edu:'voc', majorGroup:'统计学类'})?.best === 5, '中职+统计学类 → 中式烹调师仍只到五级');

console.log('\n[7] 区补叠加');
const sample = C.find(x => x.name === '供应链管理师');
const ctxPD = { ...base, years: 10, coef: 1.0, roleId: 'unemployed', districtId: 'pudong' };
const rPD = evalItem(sample, ctxPD);
ok(rPD && rPD.best === 3, `供应链管理师·从业10年 → 三级 (实际 ${rPD?.best})`);
ok(rPD && rPD.district.amount === 1800, `浦东区补 三级 A类 = 1800 (实际 ${rPD?.district.amount})`);
ok(rPD && rPD.amount === 3250, `市级 三级 A类×100% = 3250 (实际 ${rPD?.amount})`);
ok(rPD && rPD.amount + rPD.district.amount === 5050, '合计 = 3250 + 1800 = 5050');
const rPD80 = evalItem(sample, { ...ctxPD, coef: 0.8, roleId: 'employed' });
ok(rPD80 && rPD80.district.amount === 1440, `浦东区补也乘系数：1800×80% = 1440 (实际 ${rPD80?.district?.amount})`);
const rMH = evalItem(sample, { ...ctxPD, districtId: 'minhang' });
ok(rMH && rMH.district.amount === 1000, `闵行 三级 1000，不乘系数 (实际 ${rMH?.district?.amount})`);
const rSJ = evalItem(sample, { ...ctxPD, districtId: 'songjiang' });
ok(rSJ && rSJ.district.amount === 2000, `松江 三级 A类 2000 (实际 ${rSJ?.district?.amount})`);
const rPD5 = evalItem(sample, { ...base, districtId: 'pudong' });
ok(rPD5 && rPD5.district.amount === 0, '浦东 五级无区补');
ok(evalItem(byName('人工智能数据标注'), { ...base, districtId: 'pudong' })?.district.amount === 0, '专项（不分等级）无区补');

console.log('\n[8] 职业领域：年限/已持等级只对本领域证书生效');
const aiCert = byName('人工智能训练师');
const smCert = byName('供应链管理师');
const userCtx = { ...base, edu: 'bachelor', majorGroup: '统计学类', years: 5, jobGroup: '4-04',
  heldCerts: [{ code: aiCert.code, name: '人工智能训练师', level: 3 }] };
const rAi = evalItem(aiCert, userCtx);
const rSm = evalItem(smCert, userCtx);
ok(rAi && rAi.sameGroup === true, '人工智能训练师：同领域');
ok(rAi && rAi.best === 2, `已持人工智能训练师三级 + 5年 → 同证书可报二级 (实际 ${rAi?.best})`);
ok(rSm && rSm.sameGroup === false, '供应链管理师：跨领域');
ok(rSm && rSm.best === 5, `跨领域 → 5年不计入，只能报五级 (实际 ${rSm?.best})`);
ok(rSm && rSm.amount === Math.round(S.table[smCert.cat][5] * 0.8), `跨领域时按五级金额计算（${smCert.cat}类五级 ${S.table[smCert.cat][5]}×80%）`);
// 关键：持有的是"人工智能训练师三级"，不是"我这个人三级"
// 保持 jobGroup=4-04（跨领域），年限与已持证书都不应影响中式烹调师
const cookCert = byName('中式烹调师');
const rCook = evalItem(cookCert, userCtx);
ok(rCook && rCook.best === 5, `已持人工智能训练师三级 + 跨领域 → 中式烹调师只到五级 (实际 ${rCook?.best})`);
const rSmNoGroup = evalItem(smCert, { ...base, edu: 'bachelor', majorGroup: '统计学类', years: 5, jobGroup: '' });
ok(rSmNoGroup && rSmNoGroup.best === 4, `不选职业方向 → 5年仍按四级算 (实际 ${rSmNoGroup?.best})`);
const rSmNoGroupSel = evalItem(smCert, { ...base, edu: 'bachelor', majorGroup: '统计学类', years: 5, jobGroup: '4-04' });
ok(rSmNoGroupSel && rSmNoGroupSel.best === 5, `选了 4-04 领域 → 5年不计入供应链管理师 (实际 ${rSmNoGroupSel?.best})`);

console.log('\n[9] 边界');
const topCert = byName('人工智能训练师');
ok(evalItem(topCert, { ...base, heldCerts: [{ code: topCert.code, level: 1 }] }) === null,
   '已持该证书一级 → 不再推荐该证书（没有更高等级）');
ok(C.map(it => evalItem(it, { ...base, edu: 'junior', years: 0 })).filter(Boolean).every(r => r.uni || r.best === 5), '初中无经验时只能报五级/不分等级');

console.log('\n[10] 报名渠道与考试时间');
ok(P && typeof P === 'object', 'PROVIDERS 已加载');
const pKeys = Object.keys(P || {});
ok(pKeys.length >= 40, `覆盖 ${pKeys.length} 本证书`);
const nameSet = new Set(C.map(x => x.name));
const orphan = pKeys.filter(k => !nameSet.has(k));
ok(orphan.length === 0, `评价机构的证书名都能对应目录${orphan.length ? ' → ' + orphan.slice(0,5) : ''}`);
const badProv = pKeys.filter(k => !P[k].every(e => e.org && e.url && /^https:\/\//.test(e.url)));
ok(badProv.length === 0, '每条都有机构名与 https 公告链接');
ok(G && Array.isArray(G.channels) && G.channels.length >= 3, `报名渠道 ${G?.channels?.length} 条`);
ok(G && Array.isArray(G.schedule) && G.schedule.length >= 2, '考试时间说明已配置');
ok(G?.lookup && /^https:\/\//.test(G.lookup.url), '查询入口链接有效');

console.log('\n[11] 人工智能训练师的报名细节');
const aiProv = P['人工智能训练师'] || [];
ok(aiProv.length >= 3, `收录评价机构 ${aiProv.length} 家`);
ok(aiProv.some(e => e.org.includes('人工智能行业协会')), '含上海市人工智能行业协会');
const aiDetail = aiProv.find(e => e.detail);
ok(!!aiDetail, '有一份公告正文可读并提炼出细节');
if (aiDetail) {
  const d = aiDetail.detail;
  ok(!!d['申报方式'], `申报方式：${(d['申报方式'] || '').slice(0, 24)}…`);
  ok(!!d['考试安排'], '考试安排已提取（按月申报、次月考核）');
  ok(/^\d{3,4}-?\d{7,8}$/.test((d['咨询电话'] || '').replace(/\s/g, '')), `咨询电话 ${d['咨询电话']}`);
}

console.log(`\n结果：${fail === 0 ? '全部通过' : fail + ' 项失败'}`);
process.exit(fail ? 1 : 0);
