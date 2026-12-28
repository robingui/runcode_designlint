export const skillGroups = [
  {
    no: '01',
    title: 'Angular → React 迁移',
    count: 2,
    summary: '页面级 1v1 等价迁移，工程级整项目骨架化迁移，两条路径都先出方案再动手。',
    skills: [
      {
        name: 'angular-to-react-project',
        title: 'Angular → React（框架初始化）',
        tagline: '整项目转成可运行的 React 工程',
        intro: '把一个 Angular 项目整体转成可运行的 React 工程，覆盖依赖映射、环境变量、请求封装、状态、权限、全局样式、构建部署与全局壳。路由表全量注册，未转换的页面先落占位页。先出覆盖全部源文件的转换清单交人确认，再产出报告与交接台账。',
        steps: ['依赖映射 · 环境变量', '请求封装 · 状态 · 权限', '全局样式 · 全局壳', '构建部署', '路由表全量注册'],
        highlights: ['全量转换清单先确认', '未转页面自动落占位页', '报告 + 交接台账'],
      },
      {
        name: 'angular-to-react-page',
        title: 'Angular → React（页面级）',
        tagline: '单个页面 / 组件转成 React + Ant Design',
        intro: '把一个 Angular 页面或组件转成 React + Ant Design。读源码理解逻辑后先出转换方案，等你确认再写 React 代码，随后构建验证、复核，最后交付可构建的代码和一份逐行可追溯的验收报告。',
        steps: ['读源码理解逻辑', '出转换方案待确认', '写 React 代码', '构建验证', '复核交付'],
        highlights: ['React + Ant Design', '方案确认后再动手', '逐行可追溯验收报告'],
      },
    ],
  },
  {
    no: '02',
    title: '各领域组件库 Skills',
    count: 5,
    summary: '面向五套企业组件库的代码生成技能，各自绑定专属 npm 包与统一导入源。',
    skills: [
      {
        name: 'cvm-adapter',
        title: 'CVM 组件库代码生成',
        tagline: '基于 @lu14/cvm2-web-react 的代码生成',
        intro: '企业级 React 前端开发专家技能，专用于指导基于 @lu14/cvm2-web-react 组件库的代码生成。',
        package: '@lu14/cvm2-web-react',
        source: '自建组件库',
      },
      {
        name: 'ubank-adapter',
        title: 'UBank 组件库代码生成',
        tagline: '基于招行 UBank 企业网银设计系统',
        intro: '企业级 React 前端开发专家技能，专用于指导基于 @ls28.ntg/ubk-design（招行 UBank 企业网银设计系统）组件库的代码生成。',
        package: '@ls28.ntg/ubk-design',
        source: '同业组件库',
      },
      {
        name: 'zytd-adapter',
        title: 'zytd 组件库代码生成',
        tagline: '基于 @lr64.03/zytd 的代码编写与生成',
        intro: '企业级 React 前端开发专家技能，专用于指导基于 @lr64.03/zytd 组件库的代码编写与生成。',
        package: '@lr64.03/zytd',
        source: '同业组件库',
      },
      {
        name: 'gtm-adapter',
        title: '云创 GTM 组件库代码生成',
        tagline: '基于 @LF42.80/gtm-common-ui 的代码生成',
        intro: '企业级 React 前端开发专家技能，专用于指导基于 @LF42.80/gtm-common-ui 组件库的代码生成。',
        package: '@LF42.80/gtm-common-ui',
        source: '云创组件库',
      },
      {
        name: 'cbs-adapter',
        title: '云创 CBS 组件库代码生成',
        tagline: '基于 @LF42.80/cbs-common-ui 的代码生成',
        intro: '企业级 React 前端开发专家技能，专用于指导基于 @LF42.80/cbs-common-ui 组件库的代码生成。',
        package: '@LF42.80/cbs-common-ui',
        source: '云创组件库',
      },
    ],
  },
  {
    no: '03',
    title: '组件重构',
    count: 2,
    summary: '唯一分主次的技能线：主技能做量化分析与建议生成，配套技能负责依赖环境自检与补全。',
    skills: [
      {
        name: 'component-refactor',
        title: '前端代码重构技能',
        tagline: '复杂度量化评分 + 重构 prompt 生成',
        intro: '组件重构的主技能。复杂度分析使用 SonarJS 认知复杂度算法，输出 0-100 分的量化评分；重构建议生成根据检测到的代码模式，产出可直接交给 AI 执行的重构 prompt。',
        highlights: ['SonarJS 认知复杂度算法', '0-100 量化评分', '可直接执行的重构 prompt'],
        primary: true,
      },
      {
        name: 'refactor-deps-prep',
        title: 'Node 依赖包环境检测及安装技能',
        tagline: '重构前的依赖环境自检与补全',
        intro: '检查 component-refactor 技能的本地依赖是否已安装就绪；若未安装或版本不足，则自动执行 npm install 补全依赖，确保重构流程无阻塞。',
        highlights: ['依赖就绪检测', '版本不足自动补全'],
      },
    ],
  },
]

export const skillTotal = skillGroups.reduce((sum, g) => sum + g.skills.length, 0)

export const products = [
  {
    key: 'designlint',
    no: '01',
    tag: '设计规范审查',
    name: 'RunCode-DesignLint',
    desc: '专业的前端设计规范审查工具。项目级全量扫描 + 页面级实时检测，发现问题并自动修复，让设计规范真正落地。',
    feats: ['项目级全量审查', '插件端实时检测', '自动修复 · PR 闭环'],
  },
  {
    key: 'pinpoint',
    no: '02',
    tag: '智能修改代码',
    name: 'RunCode Pinpoint',
    desc: '浏览器前端编码 Agent。点击页面元素、用自然语言改代码，无需在浏览器和编辑器之间来回切换，所见即所得。',
    feats: ['点选元素 · 自然语言改码', 'AI 定位源码行号', '免切换 · 即时预览'],
  },
  {
    key: 'skills',
    no: '03',
    tag: '前端专项技能',
    name: `${skillTotal} 个 Skills`,
    desc: '覆盖 Angular 项目迁移、前端代码重构、领域组件库规范等前端专项技能集，把成熟的工程经验沉淀成可复用的能力。',
    feats: ['Angular → React 迁移', '各领域组件库 Skills', '前端代码重构'],
  },
]

export const frontendAgents = [
  {
    no: '01',
    tag: '审查与修复 Agent',
    name: 'RunCode-DesignLint',
    desc: '设计规范审查与自动修复 Agent。对项目执行全量规范扫描，定位问题并自动修复，修复结果以 PR 形式回流代码仓库。',
    feats: ['项目级全量规范扫描', '问题分级与代码定位', '自动修复并提交 PR 闭环'],
    cta: '查看 DesignLint',
    target: 'designlint',
    accent: 'blue',
  },
  {
    no: '02',
    tag: '编码 Agent',
    name: 'RunCode Pinpoint',
    desc: '浏览器里的前端编码 Agent。点选页面元素、用自然语言描述修改需求，AI 自动定位源码并完成改码，改完即时预览。',
    feats: ['点选元素 · 自然语言改码', 'AI 自动定位源码文件与行号', '浏览器即时预览，无需切换编辑器'],
    cta: '查看 Pinpoint',
    target: 'pinpoint',
    accent: 'purple',
  },
  {
    no: '03',
    tag: '专项任务 Agent',
    name: 'RunCode Skills Agent',
    desc: '由专项 Skills 驱动的前端任务 Agent。覆盖 Angular → React 迁移、企业组件库代码生成与组件重构等场景。',
    feats: ['Angular → React 迁移', '企业组件库代码生成', '复杂度量化分析与重构'],
    cta: '查看 Skills',
    target: 'skills',
    accent: 'green',
  },
]
