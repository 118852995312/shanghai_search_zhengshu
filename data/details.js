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
      { level: 5, offered: false },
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
      { level: 5, offered: false },
      { level: 4, offered: false },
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
  },

  /* ==== 以下条目根据评价机构公告补充（由 tools/apply_details.py 维护）==== */
  "品酒师": {
    intro: "上海市第二轻工业学校、上海南湖职业技术学院等机构组织评价；公告按「品酒师（白酒）」工种收费，开考四级至一级。",
    desc: "适合从事酒类品鉴、酿造与销售相关工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 450 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 450 } },
      { level: 2, offered: true, fee: { theory: 100, practice: 500, review: 400 } },
      { level: 1, offered: true, fee: { theory: 100, practice: 500, review: 400 } },
    ],
    feeNote: "公告收费表（品酒师（白酒））：四级/三级 理论 100 元 + 操作 450 元 = 550 元；二级/一级 理论 100 元 + 操作 500 元 + 综合评审 400 元 = 1000 元。",
    trainingRequired: false,
    applyNote: "受理地址：上海市浦东新区沈家弄路 650 号行政楼 5 楼 503 室。"
  },

  "咖啡师": {
    intro: "上海虹桥品汇咖啡有限公司等机构组织评价，面向社会开考五级、四级、三级。",
    desc: "适合从事咖啡制作与服务的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 550 } },
      { level: 4, offered: true, fee: { total: 650 } },
      { level: 3, offered: true, fee: { total: 800 } },
    ],
    feeNote: "上海虹桥品汇咖啡有限公司公告：认定考试费（理论+操作）五级 550 元、四级 650 元、三级 800 元；补考按科目收费（理论 130 元；操作五级 420 元、四级 520 元、三级 670 元）。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "业务受理地址：闵行区申昆路 1988 号虹桥品汇 A 栋二层；咨询电话：021-64192538；个人申报通过「虹桥品汇咖啡认证中心」微信公众号办理。"
  },

  "中式烹调师": {
    intro: "上海市餐饮烹饪行业协会组织评价，五级至一级均开考；收费含场地能源费。",
    desc: "适合从事中式烹饪工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 550 } },
      { level: 4, offered: true, fee: { total: 610 } },
      { level: 3, offered: true, fee: { total: 690 } },
      { level: 2, offered: true, fee: { total: 1450 } },
      { level: 1, offered: true, fee: { total: 1560 } },
    ],
    feeNote: "2026 年缴费表（含场地能源费）：五级 550 元、四级 610 元、三级 690 元、二级 1450 元、一级 1560 元；补考按科目收费。",
    trainingRequired: false
  },

  "西式烹调师": {
    intro: "中华职业学校组织评价，开考五级至一级；个人可直接到校报名。",
    desc: "适合从事西式烹饪工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 350 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 400 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 450 } },
      { level: 2, offered: true, fee: { total: 1100 } },
      { level: 1, offered: true, fee: { total: 1100 } },
    ],
    feeNote: "五级 450 元（理论 100 + 操作 350）、四级 500 元（理论 100 + 操作 400）、三级 550 元（理论 100 + 操作 450）；二级、一级各 1100 元（共 5 个模块，每模块 220 元）。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "个人报名：中华职业学校（黄浦区打浦路 303 弄 16 号 1 号楼 101 室）；业务咨询电话：021-63052852。"
  },

  "保卫管理员": {
    intro: "上海市企事业单位治安保卫协会组织评价，开考三级、二级、一级。",
    desc: "适合从事单位治安保卫管理工作的人员",
    levels: [
      { level: 3, offered: true, fee: { theory: 153, practice: 883 } },
      { level: 2, offered: true, fee: { theory: 153, practice: 540, review: 675 } },
      { level: 1, offered: true, fee: { theory: 153, practice: 540, review: 675 } },
    ],
    feeNote: "考核费（元/人）：三级 理论 153 + 操作 883 = 1036 元；二级/一级 理论 153 + 操作 540 + 综合测评 675 = 1368 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：虹口区天宝路 879 号 C 楼 2 楼；业务咨询电话：021-54732857、021-54103289。"
  },

  "园林绿化工": {
    intro: "上海市园林绿化行业协会组织评价，开考五级、四级、三级。",
    desc: "适合从事园林绿化施工与养护的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 450 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 650 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 1000 } },
    ],
    feeNote: "认定费用（元/人次）：五级 理论 100 + 操作 450 = 550；四级 100 + 650 = 750；三级 100 + 1000 = 1100。补考按科目收费。",
    trainingRequired: false
  },

  "房地产策划师": {
    intro: "上海市房地产经纪行业协会组织评价，开考四级、三级。",
    desc: "适合从事房地产项目策划与营销的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 300 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 380 } },
    ],
    feeNote: "四级 理论 100 元 + 操作 300 元 = 400 元；三级 理论 100 元 + 操作 380 元 = 480 元。",
    trainingRequired: false,
    applyNote: "受理地址：上海市房地产经纪行业协会相关业务受理窗口；咨询电话：021-54107779。"
  },

  "医疗护理员": {
    intro: "上海市护理学会组织评价，开考四级、三级。",
    desc: "适合从事病患照护工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 370 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 420 } },
    ],
    feeNote: "中级工/四级 理论 100 元 + 操作 370 元 = 470 元；高级工/三级 理论 100 元 + 操作 420 元 = 520 元。",
    trainingRequired: false
  },

  "康复辅助技术咨询师": {
    intro: "上海市康复器具协会组织评价，开考五级、四级。",
    desc: "适合从事康复辅具适配与咨询的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 385 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 460 } },
    ],
    feeNote: "五级 理论 100 元 + 操作 385 元 = 485 元；四级 理论 100 元 + 操作 460 元 = 560 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：普陀区大渡河路 452 号 D 栋 2 楼；业务咨询电话：021-62090010。"
  },

  "建筑信息模型技术员": {
    intro: "同济大学建筑设计研究院（集团）有限公司、上海建设管理职业技术学院等机构组织评价，开考五级、四级、三级。",
    desc: "适合从事建筑信息模型建模与应用的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 330 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 340 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 350 } },
    ],
    feeNote: "公告收费表：五级 430 元（理论 100 + 操作 330）、四级 440 元（100 + 340）、三级 450 元（100 + 350）。",
    trainingRequired: false,
    applyNote: "同济大学建筑设计研究院（集团）有限公司：业务受理地址 杨浦区四平路 1230 号；业务咨询电话 021-35377318。"
  },

  "茶艺师": {
    intro: "上海市茶叶行业协会等机构组织评价，开考五级、四级、三级。",
    desc: "适合从事茶艺服务与茶文化传播的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 680 } },
      { level: 4, offered: true, fee: { total: 780 } },
      { level: 3, offered: true, fee: { total: 830 } },
    ],
    feeNote: "「考核费」收费标准：五级 680 元、四级 780 元、三级 830 元。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "业务受理地址：杨浦区隆昌路 619 号 2 号楼 D27 室；业务咨询电话：021-58430795。"
  },

  "评茶师": {
    intro: "上海市茶叶学会组织评价，开考五级、四级、三级。",
    desc: "适合从事茶叶审评与品质检验的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 70, practice: 640 } },
      { level: 4, offered: true, fee: { theory: 70, practice: 730 } },
      { level: 3, offered: true, fee: { theory: 70, practice: 780 } },
    ],
    feeNote: "五级 理论 70 + 操作 640 = 710 元；四级 70 + 730 = 800 元；三级 70 + 780 = 850 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：徐汇区大木桥路 620 号三楼；业务咨询电话：021-65166505。"
  },

  "家政服务员": {
    intro: "上海市家庭服务业行业协会等机构组织评价；按工种分别收费，开考五级、四级、三级。",
    desc: "适合从事家务、母婴护理或家庭照护工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 50, practice: 300 } },
      { level: 4, offered: true, fee: { theory: 60, practice: 340 } },
      { level: 3, offered: true, fee: { theory: 80, practice: 370 } },
    ],
    feeNote: "公告为分科目收费明细：家务服务员 五级 理论 50 + 操作 300、四级 60 + 340、三级 80 + 370；母婴护理员 五级 50 + 350、四级 60 + 390、三级 80 + 450（元）。",
    trainingRequired: false,
    applyNote: "业务受理地址：长宁区天山路 1800 号 7 号楼 102 室；业务咨询电话：021-68880258。"
  },

  "印前处理和制作员": {
    intro: "上海市新闻出版职业技术学校等机构组织评价；公告按「印前处理和制作员（平版制版员）」工种收费，开考五级至一级。",
    desc: "适合从事印前制版与图文处理工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 310 } },
      { level: 4, offered: true, fee: { total: 330 } },
      { level: 3, offered: true, fee: { total: 400 } },
      { level: 2, offered: true, fee: { total: 1180 } },
      { level: 1, offered: true, fee: { total: 1380 } },
    ],
    feeNote: "收费标准含工本费 10 元：五级 310 元、四级 330 元、三级 400 元、二级 1180 元、一级 1380 元（理论 100 元 + 技能考核 + 综合评审 + 工本费）；在校学生按优惠价，补考按项目收费。",
    trainingRequired: false
  },

  "贵金属首饰与宝玉石检测员": {
    intro: "上海宝玉石行业协会组织评价，公告收费表列出五级。",
    desc: "适合从事贵金属首饰与宝玉石检验的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 320 } },
    ],
    feeNote: "五级 理论 100 元 + 操作 320 元 = 420 元；补考按项目收费；在校学生 8 折优惠。",
    trainingRequired: false
  },

  "插花花艺师": {
    intro: "上海建设管理职业技术学院组织评价，开考五级至二级。",
    desc: "适合从事插花设计与花艺制作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 490 } },
      { level: 4, offered: true, fee: { total: 600 } },
      { level: 3, offered: true, fee: { total: 750 } },
      { level: 2, offered: true, fee: { total: 1150 } },
    ],
    feeNote: "考核评价费（考全科）：五级 490 元、四级 600 元、三级 750 元、二级 1150 元（含综合评审 350 元）；补考按科目收费（理论 100 元，操作 390/500/650/700 元）。",
    trainingRequired: false,
    applyNote: "社评业务咨询电话：021-54610473（周老师）。"
  },

  "碳排放管理员": {
    intro: "上海市节能减排中心有限公司等机构组织评价；公告按「碳排放管理员（碳排放咨询员）」工种收费，开考三级、二级。",
    desc: "适合从事碳排放核算与咨询工作的人员",
    levels: [
      { level: 3, offered: true, fee: { theory: 100, practice: 400 } },
      { level: 2, offered: true, fee: { theory: 100, practice: 400, review: 400 } },
    ],
    feeNote: "碳排放管理员（碳排放咨询员）：三级 理论 100 + 操作 400 = 500 元；二级 理论 100 + 操作 400 + 综合评审 400 = 900 元。",
    trainingRequired: false
  },

  "无损检测员": {
    intro: "上海材料研究所有限公司组织评价；公告按「无损检测员（超声无损检测员）」工种收费，开考四级、三级。",
    desc: "适合从事无损检测技术工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 400 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 500 } },
    ],
    feeNote: "无损检测员（超声无损检测员）：四级 理论 100 + 操作 400 = 500 元；三级 理论 100 + 操作 500 = 600 元；补考按科目收费。",
    trainingRequired: false,
    applyNote: "业务受理地址：虹口区邯郸路 99 号 1 号楼业务大厅。"
  },

  "社群健康助理员": {
    intro: "上海市健康促进协会组织评价，开考四级、三级。",
    desc: "适合从事社区健康服务与健康管理的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 380 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 480 } },
    ],
    feeNote: "四级/中级工 理论 100 + 操作 380 = 480 元；三级/高级工 理论 100 + 操作 480 = 580 元。",
    trainingRequired: false
  },

  "机修钳工": {
    intro: "上海市高级技工学校组织评价，开考五级至一级。",
    desc: "适合从事机械设备安装、调试与维修工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 325 } },
      { level: 4, offered: true, fee: { total: 511 } },
      { level: 3, offered: true, fee: { total: 758 } },
      { level: 2, offered: true, fee: { total: 1536 } },
      { level: 1, offered: true, fee: { total: 1289 } },
    ],
    feeNote: "「考核费」收费标准：五级 325 元、四级 511 元、三级 758 元、二级 1536 元、一级 1289 元（公告原文如此）；另有「场地设备使用及材料能源费」见公告附件 3。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "个人申报：上海市高级技工学校个人业务受理窗口（虹口区逸仙路 88 号体育馆二楼）。"
  },

  "汽车维修工": {
    intro: "上海汽车集团股份有限公司组织评价，开考五级至一级。",
    desc: "适合从事汽车检测与维修工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 300 } },
      { level: 4, offered: true, fee: { total: 370 } },
      { level: 3, offered: true, fee: { total: 450 } },
      { level: 2, offered: true, fee: { total: 970 } },
      { level: 1, offered: true, fee: { total: 1180 } },
    ],
    feeNote: "「考核费」收费标准：五级 300 元、四级 370 元、三级 450 元、二级 970 元、一级 1180 元；场地设备使用及材料能源费、评审费另见公告附件 2。",
    trainingRequired: false
  },

  "电梯安装维修工": {
    intro: "上海三菱电梯有限公司、上海市电梯行业协会等机构组织评价，开考五级、四级、三级。",
    desc: "适合从事电梯安装、调试与维修保养工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 600 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 700 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 700 } },
    ],
    feeNote: "考核费：五级 理论 100 + 操作 600 = 700 元；四级/三级 理论 100 + 操作 700 = 800 元（操作含场地能源费）。",
    trainingRequired: false,
    applyNote: "上海三菱电梯有限公司地址：闵行区江川路 811 号；电话：021-24083030。"
  },

  "模具工": {
    intro: "上海市工业技术学校组织评价；模具工（冲压模）与模具工（注射模）收费标准相同，开考四级至一级。",
    desc: "适合从事模具制造与维修工作的人员",
    levels: [
      { level: 4, offered: true, fee: { total: 840 } },
      { level: 3, offered: true, fee: { total: 1230 } },
      { level: 2, offered: true, fee: { total: 1470 } },
      { level: 1, offered: true, fee: { total: 1850 } },
    ],
    feeNote: "2026 年公告收费标准（含场地能源费）：四级 840 元（理论 105 + 操作 385 + 场地能源 350）、三级 1230 元（105 + 775 + 350）、二级 1470 元（105 + 735 + 综合评审 630）、一级 1850 元（105 + 1115 + 630）。补考与正考同价；考前熟悉场地设备另收 30 元/小时/人次（4 小时起算）。",
    trainingRequired: false
  },

  "工具钳工": {
    intro: "上海市高级技工学校组织评价，开考五级至一级。",
    desc: "适合从事工装夹具、模具制造与钳工工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 325 } },
      { level: 4, offered: true, fee: { total: 511 } },
      { level: 3, offered: true, fee: { total: 758 } },
      { level: 2, offered: true, fee: { total: 1536 } },
      { level: 1, offered: true, fee: { total: 1289 } },
    ],
    feeNote: "「考核费」收费标准：五级 325 元、四级 511 元、三级 758 元、二级 1536 元、一级 1289 元；另有「场地设备使用及材料能源费」见公告附件 2。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "业务受理地址：虹口区逸仙路 88 号职教楼南侧底楼一站式服务中心；业务咨询电话：65421020 转 2104 分机。"
  },

  "商务数据分析师": {
    intro: "上海中侨职业技术大学组织评价，公告列出三级考核费。",
    desc: "适合从事商务数据分析与应用工作的人员",
    levels: [
      { level: 3, offered: true, fee: { theory: 110, practice: 390 } },
    ],
    feeNote: "三级考核费 500 元（理论知识 110 元 + 操作技能 390 元）。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "业务受理地址：金山区漕廊公路 3888 号；业务咨询电话：021-31616115；个人申报可到上海中侨职业技术大学办理。"
  },

  "健康照护师": {
    intro: "上海健康医学院组织评价；2026 年面向社会开考健康照护师（长期照护师）五级。",
    desc: "适合从事长期照护与健康照护服务的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 340 } },
    ],
    feeNote: "五级鉴定考核费用 440 元/人次，其中理论知识考核费 100 元、操作技能考核费 340 元。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "业务受理地址：浦东新区周祝公路 279 号 1 号楼 600 办公室；业务咨询电话：021-65881663。"
  },

  "眼镜验光师": {
    intro: "上海市眼镜行业协会组织评价，开考五级至一级。",
    desc: "适合从事眼镜验光与配镜工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 25, practice: 195 } },
      { level: 4, offered: true, fee: { theory: 60, practice: 260 } },
      { level: 3, offered: true, fee: { theory: 50, practice: 230 } },
      { level: 2, offered: true, fee: { total: 800 } },
      { level: 1, offered: true, fee: { total: 800 } },
    ],
    feeNote: "五级 220 元（理论 25 + 操作 195）、四级 280 元（理论 60 + 操作 260）、三级 320 元（理论 50 + 操作 230）；二级、一级各 800 元（含五个项目），补考 200 元/项目。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "个人报名：长宁区天山路 789 号 1 号楼 1104 室；业务咨询电话：52371062、13774481104。"
  },

  "互联网营销师": {
    intro: "上海商学院（直播销售员）、上海市网购商会（视频创推员）、上海现代服务业联合会（商品选品员）等机构分别组织评价，开考五级、四级、三级。",
    desc: "适合从事直播销售、视频创推、商品选品等互联网营销工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 358 } },
      { level: 4, offered: true, fee: { total: 418 } },
      { level: 3, offered: true, fee: { total: 518 } },
    ],
    feeNote: "各评价机构按工种分别收费：上海商学院（直播销售员）五级 358 元、四级 418 元、三级 518 元，补考 179/209/259 元/科目；上海市网购商会（视频创推员）五级 438 元（理论 100 + 操作 338）、四级 528 元（100 + 428）、三级 598 元（100 + 498）；上海现代服务业联合会（商品选品员）2025 年标准为五级 420 元、四级 520 元、三级 620 元。",
    trainingRequired: false,
    selfRegister: true,
    applyNote: "上海市网购商会业务受理地址：静安区新闸路 945 号 306 室；业务咨询电话：021-52890811。"
  },

  "劳动关系协调师": {
    intro: "上海人才服务行业协会组织评价，开考四级、三级、二级。",
    desc: "适合从事劳动关系协调与人力资源管理工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 150, practice: 150 } },
      { level: 3, offered: true, fee: { theory: 175, practice: 175 } },
      { level: 2, offered: true, fee: { theory: 225, practice: 225, review: 800 } },
    ],
    feeNote: "四级 理论 150 + 操作 150 = 300 元；三级 理论 175 + 175 = 350 元；二级 理论 225 + 操作 225 + 综合评审 800 = 1250 元。",
    trainingRequired: false,
    applyNote: "上海人才服务行业协会业务受理窗口；业务咨询电话：021-32508117。"
  },

  "呼叫中心服务员": {
    intro: "上海市算力网络协会、上海现代服务业联合会等机构组织评价，开考五级、四级、三级。",
    desc: "适合从事呼叫中心客户服务工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 250 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 300 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 350 } },
    ],
    feeNote: "考核费/补考费同价：五级 理论 100 + 操作 250 = 350 元；四级 100 + 300 = 400 元；三级 100 + 350 = 450 元。",
    trainingRequired: false,
    applyNote: "上海市算力网络协会业务受理地址：虹口区天宝路 879 号 B 楼 413 室；业务咨询电话：021-65791220。"
  },

  "密码技术应用员": {
    intro: "上海市商用密码行业协会组织评价，公告列出中级/四级考核费。",
    desc: "适合从事商用密码应用与技术工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 200, practice: 300 } },
    ],
    feeNote: "中级/四级 理论知识 200 元 + 实操技能 300 元 = 500 元；补考费用见公告。",
    trainingRequired: false
  },

  "工业机器人系统操作员": {
    intro: "上海电气控股集团有限公司等机构组织评价，开考四级、三级。",
    desc: "适合从事工业机器人操作与调试工作的人员",
    levels: [
      { level: 4, offered: true, fee: { total: 1000 } },
      { level: 3, offered: true, fee: { total: 1200 } },
    ],
    feeNote: "考核费：四级 理论 100 + 实操 670 = 770 元，加场地设备使用及材料能源费 230 元，合计 1000 元；三级 理论 100 + 实操 870 = 970 元，加场地能源费 230 元，合计 1200 元。补考与正考同价，按模块收费。",
    trainingRequired: false,
    applyNote: "上海电气控股集团有限公司业务受理地址：浦东大道 2748 号综合楼 A 楼一楼大厅；业务咨询电话：021-20605664。"
  },

  "工业机器人系统运维员": {
    intro: "上海电气控股集团有限公司组织评价，开考四级、三级。",
    desc: "适合从事工业机器人系统运行维护工作的人员",
    levels: [
      { level: 4, offered: true, fee: { total: 1280 } },
      { level: 3, offered: true, fee: { total: 1500 } },
    ],
    feeNote: "考核费：四级 理论 100 + 实操 910 = 1010 元，加场地设备使用及材料能源费 270 元，合计 1280 元；三级 理论 100 + 实操 1130 = 1230 元，加场地能源费 270 元，合计 1500 元。补考与正考同价，按模块收费。",
    trainingRequired: false,
    applyNote: "上海电气控股集团有限公司业务受理地址：浦东大道 2748 号综合楼 A 楼一楼大厅；业务咨询电话：021-20605664。"
  },

  "服装制版师": {
    intro: "上海服装行业协会、上海纺织工业职工大学（上海纺织干部学校）等机构组织评价；公告按「服装制版师（裁剪服装制版师）」收费，开考四级、三级。",
    desc: "适合从事服装制版与裁剪工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 200, practice: 500 } },
      { level: 3, offered: true, fee: { theory: 200, practice: 600 } },
    ],
    feeNote: "四级/中级工 理论 200 + 操作 500 = 700 元；三级/高级工 理论 200 + 操作 600 = 800 元。补考和正考费用一致，补考按模块收费。",
    trainingRequired: false,
    applyNote: "上海纺织工业职工大学业务受理地址：普陀区长寿路 652 号 F 座 2 楼 202 室；业务咨询电话：021-62772497。"
  },

  "机动车驾驶教练员": {
    intro: "上海华申交通人才服务促进中心组织评价，开考五级至一级。",
    desc: "适合从事机动车驾驶教学工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 180, practice: 690 } },
      { level: 4, offered: true, fee: { theory: 180, practice: 770 } },
      { level: 3, offered: true, fee: { theory: 180, practice: 1070 } },
      { level: 2, offered: true, fee: { theory: 180, practice: 920, review: 200 } },
      { level: 1, offered: true, fee: { theory: 180, practice: 920, review: 200 } },
    ],
    feeNote: "五级 理论 180 + 实操 690 = 870 元；四级 180 + 770 = 950 元；三级 180 + 1070 = 1250 元；二级/一级 理论 180 + 实操 920 + 综合评审 200 = 1300 元。补考费用与科目费用相同。",
    trainingRequired: false,
    applyNote: "个人报名：黄浦区黄陂北路 9 号 3 楼窗口；业务咨询电话：021-53950688。"
  },

  "焊工": {
    intro: "江南造船（集团）有限责任公司组织评价；公告按「焊工（电焊工）」收费，开考五级、四级、三级。",
    desc: "适合从事焊接作业的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 680 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 1080 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 1340 } },
    ],
    feeNote: "焊工（电焊工）考核费：五级 理论 100 + 实操 680 = 780 元；四级 100 + 1080 = 1180 元；三级 100 + 1340 = 1440 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：虹口区保定路 22 号二楼报名窗口；业务咨询电话：021-65456087。"
  },

  "物流服务师": {
    intro: "上海市物流协会、上海海事大学等机构组织评价，公告列出三级收费。",
    desc: "适合从事物流运营与供应链管理工作的人员",
    levels: [
      { level: 3, offered: true, fee: { theory: 250, practice: 300 } },
    ],
    feeNote: "上海市物流协会 2026 年标准：三级 理论 250 + 操作 300 = 550 元；上海海事大学公告三级同为 550 元（理论 150 + 操作 400）。",
    trainingRequired: false,
    applyNote: "上海市物流协会业务咨询电话：021-63231779。"
  },

  "电工": {
    intro: "江南造船、沪东中华造船（集团）有限公司等机构组织评价，开考五级、四级、三级。",
    desc: "适合从事电气安装、调试与维修工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 490 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 625 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 550 } },
    ],
    feeNote: "江南造船 2026 年收费表：五级 理论 100 + 实操 490 = 590 元；四级 100 + 625 = 725 元；三级 100 + 550 = 650 元。沪东中华造船（集团）有限公司公告为五级 480 元、四级 580 元、三级 650 元（含场地能源费），各机构标准不同。",
    trainingRequired: false,
    applyNote: "江南造船业务受理地址：虹口区保定路 22 号二楼报名窗口；业务咨询电话：021-65456087。"
  },

  "营养配餐员": {
    intro: "上海市餐饮烹饪行业协会组织评价，2026 年开考四级、三级。",
    desc: "适合从事营养配餐与膳食制作工作的人员",
    levels: [
      { level: 4, offered: true, fee: { total: 610 } },
      { level: 3, offered: true, fee: { total: 690 } },
    ],
    feeNote: "2026 年缴费表（含场地能源费）：四级 610 元（理论 95 + 操作 360 + 场地能源 25 + 130）、三级 690 元（105 + 410 + 35 + 140）；补考按科目收费（中级理论 120、操作 490；高级理论 140、操作 550）。",
    trainingRequired: false,
    applyNote: "业务受理地址：延安东路 59 号副楼 723 室；业务咨询电话：021-63216816。"
  },

  "西式面点师": {
    intro: "上海市食品协会组织评价，开考五级至一级。",
    desc: "适合从事西式面点制作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 530 } },
      { level: 4, offered: true, fee: { total: 590 } },
      { level: 3, offered: true, fee: { total: 670 } },
      { level: 2, offered: true, fee: { total: 1190 } },
      { level: 1, offered: true, fee: { total: 1310 } },
    ],
    feeNote: "2026 年缴费表（含场地能源费）：五级 530 元、四级 590 元、三级 670 元、二级 1190 元、一级 1310 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：静安区新闸路 945 号 309 室；业务咨询电话：021-62292732。"
  },

  "人工智能数据标注": {
    intro: "上海库帕思科技有限公司组织评价，为专项职业能力项目（人工智能数据标注、人工智能模型运用）。",
    desc: "适合从事人工智能数据标注与模型训练辅助工作的人员",
    levels: [
      { level: "none", offered: true, fee: { theory: 95, practice: 385 } },
    ],
    feeNote: "专项职业能力考核费：理论知识 95 元 + 操作技能 385 元 = 480 元（人工智能数据标注、人工智能模型运用相同）。",
    trainingRequired: false
  },

  "农产品食品检验员": {
    intro: "上海市农业广播电视学校组织评价，开考五级、四级、三级、二级。",
    desc: "适合从事农产品与食品质量检验工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 340 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 420 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 500 } },
      { level: 2, offered: true, fee: { theory: 100, practice: 580, review: 320 } },
    ],
    feeNote: "评价收费：五级 理论 100 + 操作 340 = 440 元；四级 100 + 420 = 520 元；三级 100 + 500 = 600 元；二级 理论 100 + 操作 580 + 综合评审 320 = 1000 元。补考按科目同价。",
    trainingRequired: false
  },

  "制冷空调系统安装维修工": {
    intro: "上海科技管理学校组织评价，开考五级至一级。",
    desc: "适合从事制冷与空调设备安装、调试和维修工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 200 } },
      { level: 4, offered: true, fee: { theory: 110, practice: 220 } },
      { level: 3, offered: true, fee: { theory: 120, practice: 230 } },
      { level: 2, offered: true, fee: { total: 400 } },
      { level: 1, offered: true, fee: { total: 460 } },
    ],
    feeNote: "考核费：五级 理论 100 + 操作 200 = 300 元；四级 110 + 220 = 330 元；三级 120 + 230 = 350 元；二级 400 元（四个模块，每模块 100）；一级 460 元（四个模块，每模块 115）。另收场地设备使用及能源耗材费 115/155/175 元（五/四/三级），综合能力评审费 235/320 元（二级/一级）。",
    trainingRequired: false
  },

  "动画制作员": {
    intro: "波克科技集团有限公司等机构组织评价，开考四级、三级。",
    desc: "适合从事动画制作与后期处理工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 520 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 520 } },
    ],
    feeNote: "2026 年职业技能认定收费标准：中级/四级 理论 100 + 操作 520 = 620 元；高级/三级 100 + 520 = 620 元。",
    trainingRequired: false
  },

  "包装设计师": {
    intro: "上海出版印刷高等专科学校组织评价，开考四级、三级、二级。",
    desc: "适合从事包装设计与制作工作的人员",
    levels: [
      { level: 4, offered: true, fee: { total: 550 } },
      { level: 3, offered: true, fee: { total: 600 } },
      { level: 2, offered: true, fee: { total: 1300 } },
    ],
    feeNote: "考核合计费用（含工本费 10 元）：四级 550 元（理论 100 + 技能 440 + 工本 10）、三级 600 元（100 + 490 + 10）、二级 1300 元（100 + 690 + 综合评审 500 + 工本 10）；四级、三级学生优惠价分别为 495 元、540 元，补考按项目收费。",
    trainingRequired: false
  },

  "数字化解决方案设计师": {
    intro: "中国科学院上海高等研究院组织评价，开考四级、三级。",
    desc: "适合从事数字化解决方案设计与实施工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 340 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 400 } },
    ],
    feeNote: "中级工/四级 理论 100 + 操作 340 = 440 元；高级工/三级 理论 100 + 操作 400 = 500 元。",
    trainingRequired: false
  },

  "无人机驾驶员": {
    intro: "上海玄风航空科技有限公司组织评价，开考五级至一级。",
    desc: "适合从事无人机操控与航拍作业的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 380 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 470 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 580 } },
      { level: 2, offered: true, fee: { theory: 100, practice: 500, review: 400 } },
      { level: 1, offered: true, fee: { theory: 100, practice: 600, review: 500 } },
    ],
    feeNote: "考核费（含场地能源费）：五级 理论 100 + 操作 380 = 480 元；四级 100 + 470 = 570 元；三级 100 + 580 = 680 元；二级 理论 100 + 操作 500 + 综合评审 400 = 1000 元；一级 100 + 600 + 500 = 1200 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：松江区佘山镇林荫新路 1169 号玄风航空。"
  },

  "物业管理师": {
    intro: "上海市物业管理行业协会组织评价，开考四级、三级。",
    desc: "适合从事物业管理与服务工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 150, practice: 320 } },
      { level: 3, offered: true, fee: { theory: 150, practice: 350 } },
    ],
    feeNote: "四级/中级工 理论 150 + 操作 320 = 470 元；三级/高级工 理论 150 + 操作 350 = 500 元。补考科目同价。",
    trainingRequired: false
  },

  "物联网安装调试员": {
    intro: "上海市物联网行业协会组织评价，开考五级、四级、三级。",
    desc: "适合从事物联网设备安装与调试工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 200 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 300 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 400 } },
    ],
    feeNote: "考核费：五级 理论 100 + 实操 200 = 300 元；四级 100 + 300 = 400 元；三级 100 + 400 = 500 元。补考按模块同价（理论 100 元，实操 200/300/400 元）。",
    trainingRequired: false,
    applyNote: "业务咨询电话：021-62408187。"
  },

  "电子竞技员": {
    intro: "上海市长宁区业余大学（上海市长宁区社区学院）组织评价，开考五级、四级、三级。",
    desc: "适合从事电子竞技赛事与运营相关工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 200, practice: 350 } },
      { level: 4, offered: true, fee: { theory: 220, practice: 430 } },
      { level: 3, offered: true, fee: { theory: 260, practice: 490 } },
    ],
    feeNote: "职业技能等级认定考核费：五级 理论 200 + 操作 350 = 550 元；四级 220 + 430 = 650 元；三级 260 + 490 = 750 元。",
    trainingRequired: false,
    applyNote: "业务咨询电话：021-62191923。"
  },

  "美发师": {
    intro: "上海美发美容行业协会组织评价，开考五级至一级。",
    desc: "适合从事美发设计与造型工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 530 } },
      { level: 4, offered: true, fee: { total: 600 } },
      { level: 3, offered: true, fee: { total: 710 } },
      { level: 2, offered: true, fee: { total: 1030 } },
      { level: 1, offered: true, fee: { total: 1155 } },
    ],
    feeNote: "认定收费标准（含操作技能能源费与综合评审）：五级 530 元（理论 100 + 操作 380 + 能源 50）、四级 600 元（105 + 420 + 75）、三级 710 元（110 + 515 + 85）、二级 1030 元（115 + 595 + 100 + 综合评审 125 + 95）、一级 1155 元（120 + 685 + 105 + 145 + 100）。",
    trainingRequired: false,
    applyNote: "业务咨询电话：021-63213525。"
  },

  "老年助医陪诊": {
    intro: "上海市养老服务和老龄产业协会组织评价，为专项职业能力项目。",
    desc: "适合从事老年人就医陪诊服务的人员",
    levels: [
      { level: "none", offered: true, fee: { total: 380 } },
    ],
    feeNote: "专项职业能力评价考核费合计 380 元（公告未分列理论、操作）。",
    trainingRequired: false,
    applyNote: "业务咨询电话：021-53531011。"
  },

  "药物制剂工": {
    intro: "上海医药行业协会组织评价，开考三级、二级（颗粒剂制备、片剂制备、注射剂制备三个方向）。",
    desc: "适合从事药物制剂生产与制备工作的人员",
    levels: [
      { level: 3, offered: true, fee: { theory: 150, practice: 650 } },
      { level: 2, offered: true, fee: { theory: 150, practice: 650, review: 400 } },
    ],
    feeNote: "高级工/三级 理论 150 + 操作 650 = 800 元；技师/二级 理论 150 + 操作 650 + 综合评审 400 = 1200 元（三个制备方向收费标准相同）。",
    trainingRequired: false,
    applyNote: "上海医药行业协会地址：凤阳路 250 号。"
  },

  "营养师": {
    intro: "上海市健康产业发展促进协会组织评价，开考四级、三级、二级（公共营养师）。",
    desc: "适合从事营养咨询与膳食指导工作的人员",
    levels: [
      { level: 4, offered: true, fee: { theory: 100, practice: 420 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 450 } },
      { level: 2, offered: true, fee: { theory: 100, practice: 450, review: 450 } },
    ],
    feeNote: "考务费：四级/中级工 理论 100 + 操作 420 = 520 元；三级/高级工 100 + 450 = 550 元；二级/技师 理论 100 + 操作 450 + 综合评审 450 = 1000 元。",
    trainingRequired: false,
    applyNote: "个人申报：黄浦区学前街 77 号二楼业务受理窗口。"
  },

  "车工": {
    intro: "上海航天技术研究院组织评价，开考五级至一级；分为普通车工与数控车工两个方向。",
    desc: "适合从事车床加工工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 530 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 660 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 760 } },
      { level: 2, offered: true, fee: { theory: 100, practice: 630, review: 550 } },
      { level: 1, offered: true, fee: { theory: 100, practice: 760, review: 600 } },
    ],
    feeNote: "2026 年考核费（车工/普通车工）：五级 理论 100 + 操作 530 = 630 元；四级 100 + 660 = 760 元；三级 100 + 760 = 860 元；二级 理论 100 + 操作 630 + 评审 550 = 1280 元；一级 100 + 760 + 评审 600 = 1460 元。数控车工：四级 860 元、三级 980 元、二级 1620 元、一级 1780 元。另收刀具费、材料费（见公告附件）。",
    trainingRequired: false
  },

  "音响调音员": {
    intro: "上海市数字内容产业促进中心组织评价，开考五级、四级、三级。",
    desc: "适合从事音响调音与现场扩声工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 220, practice: 560 } },
      { level: 4, offered: true, fee: { theory: 250, practice: 590 } },
      { level: 3, offered: true, fee: { theory: 270, practice: 630 } },
    ],
    feeNote: "2026 年等级认定考核费：五级 理论 220 + 操作 560 = 780 元；四级 250 + 590 = 840 元；三级 270 + 630 = 900 元；毕业学年学生优惠价 450/600/700 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：浦东新区康桥东路 111 号 19 号楼 2 层；业务咨询电话：021-50187907。"
  },

  "食品安全管理师": {
    intro: "上海市食品安全工作联合会组织评价，开考五级、四级、三级。",
    desc: "适合从事食品安全管理与检验工作的人员",
    levels: [
      { level: 5, offered: true, fee: { theory: 100, practice: 300 } },
      { level: 4, offered: true, fee: { theory: 100, practice: 380 } },
      { level: 3, offered: true, fee: { theory: 100, practice: 450 } },
    ],
    feeNote: "五级/初级工 理论 100 + 操作 300 = 400 元；四级/中级工 100 + 380 = 480 元；三级/高级工 100 + 450 = 550 元。",
    trainingRequired: false,
    applyNote: "业务受理地址：徐汇区大木桥路 588 号 502 室；业务咨询电话：021-56030286 转 804。"
  },

  "美容师": {
    intro: "上海美发美容行业协会组织评价，开考五级至一级。",
    desc: "适合从事美容护理与皮肤管理工作的人员",
    levels: [
      { level: 5, offered: true, fee: { total: 510 } },
      { level: 4, offered: true, fee: { total: 600 } },
      { level: 3, offered: true, fee: { total: 680 } },
      { level: 2, offered: true, fee: { total: 990 } },
      { level: 1, offered: true, fee: { total: 1015 } },
    ],
    feeNote: "认定收费标准（含操作技能能源费与综合评审）：五级 510 元（理论 100 + 操作 335 + 能源 75）、四级 600 元（105 + 390 + 105）、三级 680 元（110 + 435 + 135）、二级 990 元（115 + 595 + 100 + 综合评审 105 + 75）、一级 1015 元（120 + 605 + 100 + 105 + 85）。",
    trainingRequired: false,
    applyNote: "业务咨询电话：021-63213525。"
  }
};
