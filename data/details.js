/**
 * 证书详情 —— 人工维护，按证书名称索引（名称在 catalog.js 中唯一）
 *
 * 只收录「有额外内容」的证书；没有条目的证书，详情页会退化为通用模板。
 * 费用单位：元。只写已核实的数字，未核实的字段留空，页面显示“以评价机构公告为准”。
 *
 * levels[].level 与 rules.js 一致：5=五级(最低) … 1=一级(最高)
 * fee 支持三种写法：{theory, practice}、{theory, practice, review}、{total}
 */
window.CERT_DETAILS = {
  "人工智能训练师": {
    intro: "面向数据标注、模型训练与调优等岗位的新职业。五级—三级由社会培训评价组织认定，二级/一级由上海交通大学组织认定；个人可直接报名，不要求先参加培训。",
    desc: "适合从事人工智能相关工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 200 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 300 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 400 } },
      { level: 2, offered: true, note: "由上海交通大学组织认定；公开考务费暂未收录，以交大公示为准" },
      { level: 1, offered: true, note: "由上海交通大学组织认定；公开考务费暂未收录，以交大公示为准" }
    ],
    feeNote: "五级—三级考务费见上表；二级/一级由上海交通大学组织认定，公开收费以交大公示为准，暂未收录具体金额。补考按未通过的模块收费；费用不含培训费。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "申报分团体申报和个人申报：培训机构学员、院校学生由机构/院校统一报；其他人员可直接向评价机构报名。个人报名需带身份证、学历或工作年限等申报条件材料。二级/一级报名可向上海交通大学咨询。",
    faq: [
      { q: "不报培训班能自己报名吗？", a: "可以。职业技能等级认定不设培训前置条件，个人可直接到评价机构受理点报名，只交考务费。" },
      { q: "报名费包含培训吗？", a: "不包含。考务费按理论、实操两个模块收取；培训费由培训机构另行收取，完全自愿。" },
      { q: "考试没过怎么办？", a: "可按未通过的模块申请补考，补考费与正考同模块一致；五级至三级成绩有效期为两年。" }
    ],
    sources: [
      { title: "上海市人社局 · 职业技能等级评价信息", url: "https://rsj.sh.gov.cn/tzyjndjpj_17837/index.html" }
    ]
  },

  "企业人力资源管理师": {
    intro: "上海市技师协会组织评价；面向社会开考四级、三级，二级、一级以协会公告为准。",
    desc: "适合从事人力资源管理工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 175, practice: 175 } },
      { level: 3, offered: true, fee: { theory: 200, practice: 200 } },
      { level: 2, offered: false, fee: { theory: 225, practice: 225, review: 800 } },
      { level: 1, offered: false, fee: { theory: 250, practice: 250, review: 950 } }
    ],
    feeNote: "面向社会开考四级、三级；二级、一级含综合评审费，是否开考以协会公告为准。补考按模块收费。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "个人申报通过「上海技师协会等级认定」微信小程序办理；业务受理窗口：广济路 838 号 A 栋 A207 室。"
  },

  "职业培训师": {
    intro: "上海市技师协会组织评价；面向社会开考三级，二级、一级以协会公告为准。",
    desc: "适合从事职业培训与教学工作的人员",
    levels: [
      { level: 3, offered: true, fee: { theory: 200, practice: 200 } },
      { level: 2, offered: false, fee: { theory: 250, practice: 250, review: 800 } },
      { level: 1, offered: false, fee: { theory: 300, practice: 300, review: 950 } }
    ],
    feeNote: "面向社会开考三级；二级、一级含综合评审费，是否开考以协会公告为准。补考按模块收费。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "个人申报通过「上海技师协会等级认定」微信小程序办理；业务受理窗口：广济路 838 号 A 栋 A207 室。"
  },

  "钟表维修工": {
    intro: "上海市钟表行业协会组织评价，五级至一级均开考。",
    desc: "适合从事钟表维修工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 600 } },
      { level: 4, offered: true, fee: { total: 700 } },
      { level: 3, offered: true, fee: { total: 800 } },
      { level: 2, offered: true, fee: { total: 1000 } },
      { level: 1, offered: true, fee: { total: 1200 } }
    ],
    feeNote: "考核费按等级一口价，补考与正考同价。",
    trainingRequired: false
  },

  "计算机程序设计员": {
    intro: "上海市软件行业协会、上海浦东软件园等机构组织评价。",
    desc: "从事软件开发、程序设计的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 100, practice: 300 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "供应链管理师": {
    intro: "上海现代服务业联合会、上海中侨职业技术大学等机构组织评价。",
    desc: "从事供应链与物流管理的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 95, practice: 455 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "网络与信息安全管理员": {
    intro: "上海市信息安全行业协会、上海市互联网业联合会等机构组织评价。",
    desc: "从事网络与信息安全管理工作的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 100, practice: 450 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "广告设计师": {
    intro: "上海市广告协会、上海市信息管理学校等机构组织评价。",
    desc: "从事广告设计与创意工作的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 160, practice: 530 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "全媒体运营师": {
    intro: "上海市多媒体行业协会、上海临港科技创业中心等机构组织评价。",
    desc: "从事全媒体内容运营的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 110, practice: 390 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "电子商务师": {
    intro: "上海市商业联合会、上海现代服务业联合会等机构组织评价。",
    desc: "从事电子商务运营与管理的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 250, practice: 250 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "养老护理员": {
    intro: "上海市养老服务和老龄产业协会等机构组织评价。",
    desc: "从事养老照护服务的人员",
    levels: [{ level: 3, offered: true, fee: { theory: 90, practice: 570 } }],
    feeNote: "目前仅收录三级考务费；其他等级以评价机构公告为准。",
    trainingRequired: false
  },

  "保育师": {
    intro: "上海市托幼协会组织评价。",
    desc: "从事幼儿保育工作的人员",
    levels: [
      { level: 4, offered: true, fee: { total: 450 } },
      { level: 3, offered: true, fee: { theory: 60, practice: 520 } }
    ],
    feeNote: "四级为考试费合计；三级为理论+实操；以评价机构公告为准。",
    trainingRequired: false
  }
};
