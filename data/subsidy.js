/**
 * 上海市职业技能提升补贴标准
 * 依据：沪人社规〔2025〕7号《关于进一步完善职业技能提升补贴政策的通知》
 * 金额单位：元。key 为技能等级，none 表示不分等级的专项/资格类证书。
 * 本表为"基准补贴额"，实际到手 = 基准 × 身份系数。
 */
window.SUBSIDY = {
  meta: {
    docNo: '沪人社规〔2025〕7号',
    source: 'https://rsj.sh.gov.cn/tgsgg_17341/20250527/t0035_1434015.html',
    published: '2025-05-27'
  },
  table: {
    A: { 5: 1950, 4: 2600, 3: 3250, 2: 3900, 1: 4550, none: 1000 },
    B: { 5: 1500, 4: 2000, 3: 2700, 2: 3200, 1: 3700, none: 800 },
    C: { 5: 800, 4: 800, 3: 1500, 2: 1500, 1: 1500, none: 500 }
  },
  /** 身份 → 补贴系数。detail 用于页面上「当前身份」的提示，只展示当前选中的一项。 */
  identity: [
    { id: 'employed', label: '本市在职职工', coef: 0.8, waitMonths: 6,
      note: '持证后在本市持续就业满6个月按此标准',
      detail: '获证后在本市连续就业、社保缴费满 6 个月，按 80% 申领。' },
    { id: 'flexible', label: '灵活就业人员', coef: 1.0, waitMonths: 0,
      note: '办理灵活就业登记',
      detail: '没有 6 个月等待期，按 100% 申领。' },
    { id: 'unemployed', label: '本市户籍失业人员', coef: 1.0, waitMonths: 0,
      note: '办理失业登记',
      detail: '没有 6 个月等待期，按 100%；申请时已重新就业按 120%。' },
    { id: 'unemployed_job', label: '失业后重新就业（120%）', coef: 1.2, waitMonths: 0,
      note: '获证后实现就业，按120%',
      detail: '本市户籍失业人员获证后重新就业，按 120% 申领。' },
    { id: 'student', label: '毕业学年学生', coef: 0.8, waitMonths: 0,
      note: '毕业学年取得证书',
      detail: '按 80% 申领；申请时已在沪就业按 100%。' },
    { id: 'student_stay', label: '毕业学年学生（留沪就业）', coef: 1.0, waitMonths: 0,
      note: '毕业学年获证且在本市就业',
      detail: '毕业学年获证且在本市就业，按 100% 申领。' }
  ]
};
