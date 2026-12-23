import { useState, useRef, useEffect } from 'react'
import Modal from '../components/Modal.jsx'

const STEPS = ['填写 Git 仓库信息', '发起扫描任务', '查看扫描结果', '发起修复', '查看修复结果']

const MOCK_ISSUES = [
  { id: 'CLR-1024', page: '/dashboard', file: 'src/pages/Dashboard/index.tsx', line: 128, rule: 'color/non-standard-value', level: 'err', desc: '颜色 #2E8CF0 不在设计规范色板中，建议替换为 --color-primary (#1B6BFF)' },
  { id: 'SPC-0531', page: '/order/detail', file: 'src/components/OrderCard/styles.less', line: 42, rule: 'spacing/magic-number', level: 'warn', desc: '使用了魔法间距值 13px，建议使用间距令牌 spacing-md (12px)' },
  { id: 'TYP-0117', page: '/login', file: 'src/pages/Login/Form.tsx', line: 87, rule: 'font-size/out-of-scale', level: 'warn', desc: '字号 17px 不在字号阶梯中，建议使用 16px (font-md)' },
  { id: 'RAD-0092', page: '/order/detail', file: 'src/components/Modal/Modal.tsx', line: 56, rule: 'radius/inconsistent', level: 'info', desc: '圆角 6px 与组件规范 8px (radius-md) 不一致' },
  { id: 'CLR-1187', page: '/dashboard', file: 'src/components/Table/Header.tsx', line: 33, rule: 'color/hardcoded-rgba', level: 'err', desc: '硬编码 rgba(0,0,0,0.45)，建议使用 --color-text-secondary 令牌' },
  { id: 'BTN-0233', page: '/setting', file: 'src/pages/Setting/index.tsx', line: 210, rule: 'button/deprecated-size', level: 'warn', desc: '使用了已废弃的 size="small"，建议迁移为 size="sm" 规范写法' },
]

const PROJECT_ICONS = ['🧊', '🛒', '📦', '🚀', '🧭', '🔧']

/* 扫描状态：扫描中 / 扫描完成 / 扫描失败 */
const SCAN_STATE = {
  running: { label: '扫描中', cls: 'info' },
  done: { label: '扫描完成', cls: 'ok' },
  failed: { label: '扫描失败', cls: 'err' },
}
const scanStateOf = (s) => {
  if (s.scanStatus && SCAN_STATE[s.scanStatus]) return s.scanStatus
  if (s.status === 'scanning') return 'running'
  return 'done'
}

/* 修复状态：待修复 → 已修复（已提交 PR） → 已采纳（已合并 PR） */
const FIX_STATUS = {
  pending: { label: '待修复', cls: 'warn' },
  fixed: { label: '已修复（已提交 PR）', cls: 'ok' },
  merged: { label: '已采纳（已合并 PR）', cls: 'merged' },
}
/* 兼容早期版本存在 localStorage 里的状态值 */
const fixStateOf = (s) => {
  if (FIX_STATUS[s.status]) return s.status
  if (s.status === '已完成' || s.status === '修复中') return 'fixed'
  return 'pending'
}

const now = () => new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')

/* ---------- localStorage 持久化（识别"非首次"用户） ---------- */
const load = (key, fallback) => {
  try {
    const v = localStorage.getItem('rcdl_' + key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}
const save = (key, val) => {
  try { localStorage.setItem('rcdl_' + key, JSON.stringify(val)) } catch { /* ignore */ }
}

const relTime = (ts) => {
  const m = Math.floor((Date.now() - ts) / 60000)
  if (m < 1) return '刚刚'
  if (m < 60) return `${m} 分钟前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} 小时前`
  return `${Math.floor(h / 24)} 天前`
}

export default function ProjectReview({ notify }) {
  /* 已有项目 → 列表视图；否则 → 首次向导 */
  const [projects, setProjects] = useState(() => load('projects', []))
  const [scans, setScans] = useState(() => load('scans', []))
  const [view, setView] = useState(() => (load('projects', []).length > 0 ? 'list' : 'wizard'))

  const [step, setStep] = useState(1)
  const [projName, setProjName] = useState('')
  const [repo, setRepo] = useState('')
  const [branch, setBranch] = useState('')
  const [specType, setSpecType] = useState('leantar')
  const [file, setFile] = useState(null)
  const [scanPct, setScanPct] = useState(0)
  const [scanError, setScanError] = useState('')
  const [fixPct, setFixPct] = useState(0)
  const [fixLogs, setFixLogs] = useState([])
  const [selected, setSelected] = useState(() => new Set(MOCK_ISSUES.map((i) => i.id)))
  const [dragOver, setDragOver] = useState(false)
  const [fixedIds, setFixedIds] = useState([])
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [levelFilter, setLevelFilter] = useState('all')   // all | err | warn | info
  const [issueQuery, setIssueQuery] = useState('')        // 搜索文件或问题描述
  const inputRef = useRef(null)
  const scanIdRef = useRef(null)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearInterval), [])
  useEffect(() => save('projects', projects), [projects])
  useEffect(() => save('scans', scans), [scans])

  /* 修复进度到 100% 后自动进入「查看修复结果」 */
  useEffect(() => {
    if (step !== 4 || fixPct < 100) return
    const t = setTimeout(() => setStep(5), 900)
    return () => clearTimeout(t)
  }, [step, fixPct])

  const counts = {
    err: MOCK_ISSUES.filter((i) => i.level === 'err').length,
    warn: MOCK_ISSUES.filter((i) => i.level === 'warn').length,
    info: MOCK_ISSUES.filter((i) => i.level === 'info').length,
  }

  /* 本次待修复的问题（已勾选且尚未修复） */
  const fixedIssues = MOCK_ISSUES.filter((i) => fixedIds.includes(i.id))

  /* 扫描结果：按风险等级 + 关键字（文件名/规则）过滤 */
  const visibleIssues = (() => {
    const q = issueQuery.trim().toLowerCase()
    return MOCK_ISSUES.filter((it) => {
      if (levelFilter !== 'all' && it.level !== levelFilter) return false
      if (q && !it.file.toLowerCase().includes(q) && !it.desc.toLowerCase().includes(q) && !it.rule.toLowerCase().includes(q) && !it.id.toLowerCase().includes(q)) return false
      return true
    })
  })()

  /* ---------- 向导：第 1 步 ---------- */
  const pickFile = (f) => {
    if (!f) return
    if (!f.name.endsWith('.md')) {
      notify('仅支持上传 .md 格式的设计规范文档')
      return
    }
    setFile(f.name)
  }

  const canScan = repo.trim() && branch.trim() && (specType === 'leantar' || file)

  const rulesLabel =
    specType === 'leantar'
      ? 'LeanStar 设计规范'
      : `${file || '自定义'} · 自定义规则集`

  /* 兼容旧数据：去除历史记录中残留的版本信息 */
  const cleanRules = (r) => String(r || '').replace('v1.4 · 42 条规则', '').trim()

  const downloadTemplate = () => {
    const content = `# 设计规范模板（design.md）\n\n> 请按以下结构填写团队设计规范，RunCode-DesignLint 将据此生成校验规则。\n\n## 1. 颜色 Color\n- 主色 primary: #1B6BFF\n- 成功色 success: #35D49A\n- 警告色 warning: #FFB547\n- 错误色 error: #FF6B7A\n\n## 2. 字体 Typography\n- font-sm: 12px\n- font-md: 14px\n- font-lg: 16px\n\n## 3. 间距 Spacing\n- spacing-sm: 8px\n- spacing-md: 12px\n- spacing-lg: 16px\n\n## 4. 圆角 Radius\n- radius-sm: 4px\n- radius-md: 8px\n- radius-lg: 12px\n\n## 5. 组件规范 Components\n- 按钮尺寸：sm(28px) / md(36px) / lg(44px)\n- 输入框高度：36px\n`
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'design-template.md'
    a.click()
    URL.revokeObjectURL(url)
    notify('设计规范模板已开始下载')
  }

  /* 下载扫描报告（Markdown） */
  const downloadReport = () => {
    const active = projects.find((p) => p.id === activeProjectId)
    const scan = scans.find((s) => s.projectId === activeProjectId) || scans[0] || null
    const name =
      active?.name || scan?.projectName || projName.trim() || repo.split('/').pop().replace(/\.git$/, '') || '未命名项目'
    const branchName = branch || scan?.branch || active?.branch || '—'
    const gitUrl = repo || scan?.repo || active?.gitUrl || '—'
    const spec = scan?.rules || rulesLabel
    const scanAt = scan?.time || new Date().toLocaleString('zh-CN', { hour12: false })
    const levelText = { err: '高', warn: '中', info: '低' }

    const rows = MOCK_ISSUES.map((it) =>
      `| ${it.id} | ${levelText[it.level]} | ${it.page} | \`${it.file}:${it.line}\` | ${it.rule} | ${it.desc} | ${
        fixedIds.includes(it.id) ? '已修复' : '待修复'
      } |`
    )

    const content = `# RunCode-DesignLint 扫描报告

## 项目信息

| 项目 | 内容 |
| --- | --- |
| 项目名称 | ${name} |
| Git 仓库 | ${gitUrl} |
| 分支 | ${branchName} |
| 设计规范 | ${spec} |
| 扫描时间 | ${scanAt} |
| 问题总数 | ${MOCK_ISSUES.length} |

## 风险分布

| 风险等级 | 数量 |
| --- | --- |
| 高风险 | ${counts.err} |
| 中风险 | ${counts.warn} |
| 低风险 | ${counts.info} |
| 合计 | ${MOCK_ISSUES.length} |

## 问题清单

| 问题 ID | 风险等级 | 页面 | 文件名 | 规则 | 问题描述 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

---
本报告由 RunCode-DesignLint 生成，如需复现请对上述仓库与分支重新发起扫描。
`
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `designlint-report-${name}-${branchName}.md`
    a.click()
    URL.revokeObjectURL(url)
    notify('扫描报告已开始下载')
  }

  /* 发起扫描：完成后登记项目 + 写入扫描记录 */
  const startScan = () => {
    if (!canScan) {
      notify(specType === 'custom' ? '请先填写 Git 仓库地址、分支并上传 design.md' : '请先填写 Git 仓库地址与分支')
      return
    }
    setStep(2)
    setScanPct(0)
    setScanError('')
    /* 新一轮扫描 = 新的问题快照：清空上一轮的修复标记与勾选 */
    setFixedIds([])
    setSelected(new Set(MOCK_ISSUES.map((i) => i.id)))
    /* 仓库地址不像合法 Git 地址 → 模拟克隆失败，用于展示「扫描失败」 */
    const willFail = !/^(https?:\/\/|git@|ssh:\/\/|git:\/\/)/i.test(repo.trim())
    /* 先落一条「扫描中」记录，扫描完成后原地更新为「扫描完成」 */
    const sid = `SCAN-${Date.now().toString(36).toUpperCase().slice(-5)}`
    scanIdRef.current = sid
    setScans((list) => [
      {
        id: sid,
        projectId: activeProjectId,
        projectName: projName.trim() || repo.split('/').pop().replace(/\.git$/, ''),
        repo, branch, commit: '—',
        rules: rulesLabel, time: now(), ts: Date.now(), duration: '—',
        issues: [], total: 0, err: 0, warn: 0, info: 0,
        scanStatus: 'running', status: 'pending',
      },
      ...list,
    ])
    const t = setInterval(() => {
      setScanPct((p) => {
        if (willFail && p >= 62) {
          clearInterval(t)
          setScanError('无法克隆仓库：请检查 Git 地址是否有效，或确认仓库是否公开 / 已授权')
          setScans((list) => list.map((s) => (s.id === scanIdRef.current ? { ...s, scanStatus: 'failed' } : s)))
          return 62
        }
        if (p >= 100) {
          clearInterval(t)
          const name = projName.trim() || repo.split('/').pop().replace(/\.git$/, '')
          const pid = `P-${Date.now().toString(36)}`
          let newPid = pid
          setProjects((list) => {
            /* 同一 仓库+分支 视为同一个扫描项目，再次扫描则更新 */
            const i = list.findIndex((x) => x.name === name && x.branch === branch)
            if (i >= 0) {
              newPid = list[i].id
              const copy = [...list]
              copy[i] = { ...copy[i], lastScanAt: Date.now(), total: MOCK_ISSUES.length, severe: counts.err, fixRunning: false, fixPct: 0 }
              return copy
            }
            return [
              {
                id: pid, name, gitUrl: repo, branch,
                icon: PROJECT_ICONS[list.length % PROJECT_ICONS.length],
                lastScanAt: Date.now(), total: MOCK_ISSUES.length, severe: counts.err,
                fixedCount: 0, fixRunning: false, fixPct: 0, logs: [],
              },
              ...list,
            ]
          })
          setActiveProjectId(newPid)
          const finished = {
            projectId: newPid, projectName: name,
            repo, branch, commit: Date.now().toString(16).slice(-7),
            rules: rulesLabel, time: now(), ts: Date.now(),
            duration: `${(1.4 + Math.random() * 2).toFixed(1)}s`,
            issues: MOCK_ISSUES, total: MOCK_ISSUES.length,
            err: counts.err, warn: counts.warn, info: counts.info,
            scanStatus: 'done', status: 'pending',
          }
          setScans((list) => {
            const sid = scanIdRef.current
            return list.some((s) => s.id === sid)
              ? list.map((s) => (s.id === sid ? { ...s, ...finished } : s))
              : [{ id: sid, ...finished }, ...list]
          })
          setTimeout(() => setStep(3), 400)
          return 100
        }
        return Math.min(100, p + 4)
      })
    }, 60)
    timers.current.push(t)
  }

  /* ---------- 向导：第 3/4 步（修复） ---------- */
  /* 点击「开始修复」先弹窗要求填写看板卡片编号 */
  const openFixCard = () => {
    if (selected.size === 0) {
      notify('请至少选择一个问题发起修复')
      return
    }
    if ([...selected].filter((id) => !fixedIds.includes(id)).length === 0) {
      notify('所选问题均已修复，无需重复发起')
      return
    }
    setCardNo('')
    setCardErr('')
    setFixBranch(`fix/designlint-${Date.now().toString().slice(-6)}`)
    setFixCardOpen(true)
  }

  const confirmFixCard = () => {
    const no = cardNo.trim()
    if (!no) {
      setCardErr('请填写看板卡片编号，便于修复结果回填到需求卡片')
      return
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9_\-]{1,31}$/.test(no)) {
      setCardErr('编号格式不正确，仅支持字母、数字、短横线与下划线（2–32 位）')
      return
    }
    setFixCardOpen(false)
    startFix(no)
  }

  const startFix = (cardNo) => {
    if (selected.size === 0) {
      notify('请至少选择一个问题发起修复')
      return
    }
    const ids = [...selected].filter((id) => !fixedIds.includes(id))
    if (ids.length === 0) {
      notify('所选问题均已修复，无需重复发起')
      return
    }
    setStep(4)
    setFixPct(0)
    setFixTotal(ids.length)
    setFixCard(cardNo)
    setFixLogs([
      `[init] commit 信息将关联看板卡片 ${cardNo}`,
      `[init] 已创建修复分支 ${fixBranch || `fix/designlint-${Date.now().toString().slice(-6)}`}`,
    ])
    if (activeProjectId) {
      setProjects((list) => list.map((p) => (p.id === activeProjectId ? { ...p, fixRunning: true, fixPct: 0, cardNo, fixTotal: ids.length, fixBranch } : p)))
    }
    const total = ids.length
    const per = 100 / (total + 1)
    let idx = 0
    const t = setInterval(() => {
      setFixPct((p) => {
        const next = Math.min(100, p + 2)
        if (next >= Math.round((idx + 1) * per) && idx < total) {
          const it = MOCK_ISSUES.find((m) => m.id === ids[idx])
          idx += 1
          if (it) setFixLogs((logs) => [...logs, `[fix] ${it.id} · ${it.file} 已自动修复并通过规范校验`])
        }
        if (activeProjectId) {
          setProjects((list) => list.map((x) => (x.id === activeProjectId ? { ...x, fixPct: next } : x)))
        }
        if (next >= 100) {
          clearInterval(t)
          setFixedIds((prev) => [...new Set([...prev, ...ids])])
          setFixLogs((logs) => {
            const done = [...logs, `[done] 共修复 ${total} 个问题，已推送到远端修复分支，可在 PR 中评审合入`]
            if (activeProjectId) {
              setProjects((list) => list.map((x) => (x.id === activeProjectId ? { ...x, fixRunning: false, fixedCount: (x.fixedCount || 0) + total, logs: done } : x)))
            }
            setScans((list) => list.map((s) => (s.projectId === activeProjectId && fixStateOf(s) === 'pending' ? { ...s, status: 'fixed', fixedAt: Date.now(), cardNo, fixedIds: [...new Set([...fixedIds, ...ids])] } : s)))
            return done
          })
        }
        return next
      })
    }, 80)
    timers.current.push(t)
  }

  const toggle = (id) => {
    setSelected((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  /* ---------- 列表 ↔ 向导 的导航 ---------- */
  const [confirmClear, setConfirmClear] = useState(false)
  const [fixDetail, setFixDetail] = useState(null)   // 修复详情弹窗
  const [fixCardOpen, setFixCardOpen] = useState(false) // 看板卡片编号弹窗
  const [cardNo, setCardNo] = useState('')
  const [cardErr, setCardErr] = useState('')
  const [fixCard, setFixCard] = useState('')          // 当前修复任务关联的看板卡片
  const [fixBranch, setFixBranch] = useState('')      // 本次修复分支（打开弹窗时固定）
  const [fixTotal, setFixTotal] = useState(0)         // 本次修复的问题数
  const [filter, setFilter] = useState({ project: '', repo: '', branch: '' })

  /* 历史记录的查询：项目 / 仓库 / 分支 */
  const options = {
    projects: [...new Set(scans.map((s) => s.projectName).filter(Boolean))],
    repos: [...new Set(scans.map((s) => s.repo).filter(Boolean))],
    branches: [...new Set(scans.map((s) => s.branch).filter(Boolean))],
  }
  const filteredScans = scans.filter(
    (s) =>
      (!filter.project || s.projectName === filter.project) &&
      (!filter.repo || s.repo === filter.repo) &&
      (!filter.branch || s.branch === filter.branch)
  )

  const clearAllData = () => {
    try {
      localStorage.removeItem('rcdl_projects')
      localStorage.removeItem('rcdl_scans')
    } catch { /* ignore */ }
    setProjects([]); setScans([]); setFixedIds([])
    setActiveProjectId(null); setStep(1)
    setConfirmClear(false)
    setView('wizard')
    notify('已清除全部扫描数据')
  }

  const openNewProject = () => {
    setProjName(''); setRepo(''); setBranch(''); setFile(null); setSpecType('leantar')
    setStep(1); setActiveProjectId(null)
    setView('wizard')
    window.scrollTo({ top: 0 })
  }

  /* 项目卡片状态：取该项目最近一次扫描的状态 */
  const projectStatus = (p) => {
    if (p.fixRunning) return { key: 'fixing', label: `修复中 ${p.fixPct || 0}%`, cls: 'ok' }
    const latest = scans.find((s) => s.projectId === p.id)
    const key = latest ? fixStateOf(latest) : 'pending'
    if (key === 'scanning') return { key, label: '扫描中', cls: 'info' }
    if (key === 'fixed') return { key, label: '已修复待合并PR', cls: 'ok' }
    if (key === 'merged') return { key, label: '已采纳', cls: 'merged' }
    return {
      key: 'pending',
      label: p.severe > 0 ? `${p.severe} 个高风险问题` : '待修复',
      cls: p.severe > 0 ? 'err' : 'warn',
    }
  }

  /* 采纳：PR 已合并 */
  const adoptScan = (s) => {
    setScans((list) => list.map((x) => (x.id === s.id ? { ...x, status: 'merged', mergedAt: Date.now() } : x)))
    notify(`已标记为已采纳：${s.projectName} · ${s.branch}`)
  }

  const openProject = (p, target) => {
    setActiveProjectId(p.id)
    if (target === 'result') {
      setStep(3)
    } else {
      setFixPct(p.fixPct || 0)
      setFixLogs(p.logs?.length ? p.logs : [`[info] 项目 ${p.name} 存在进行中的修复任务`])
      setFixCard(p.cardNo || '')
      setFixTotal(p.fixTotal || 0)
      setFixBranch(p.fixBranch || '')
      setStep(4)
    }
    setView('wizard')
    window.scrollTo({ top: 0 })
  }

  /* ---------- 渲染：我的项目列表视图 ---------- */
  if (view === 'list') {
    return (
      <main className="fade-in">
        <div className="page-head container">
          <h1>前端设计规范<span className="grad-text">扫描及修复</span></h1>
          <p>项目级审查 · 全程在网页端完成，无需本地安装任何工具</p>
        </div>

        <div className="container list-page">
          {/* 我的项目 */}
          <div className="list-row-head">
            <h3 className="list-title">我的项目</h3>
            <div className="list-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>🗑 清除数据</button>
              <button className="btn btn-primary btn-sm" onClick={openNewProject}>+ 新建扫描任务</button>
            </div>
          </div>

          {confirmClear && (
            <div className="confirm-bar fade-in">
              <span>确定清除全部扫描数据？清除后将恢复到首次使用状态，此操作不可撤销。</span>
              <div className="list-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>取消</button>
                <button className="btn btn-primary btn-sm" onClick={clearAllData}>确认清除</button>
              </div>
            </div>
          )}

          <div className="project-list">
            {projects.map((p) => {
              const st = projectStatus(p)
              const latest = scans.find((s) => s.projectId === p.id)
              return (
                <div className="project-card" key={p.id}>
                  <div className="project-icon">{p.icon || '📦'}</div>
                  <div className="project-info">
                    <div className="project-name">
                      {p.name}
                      <span className="branch-badge">🌿 {p.branch}</span>
                    </div>
                    <div className="project-meta">
                      <span style={{ fontFamily: 'var(--mono)' }}>{p.gitUrl}</span>
                      <span className="meta-dot">·</span>
                      上次扫描：{relTime(p.lastScanAt)}
                    </div>
                  </div>
                  <div className="project-side">
                    <span className={`tag ${st.cls}`}>{st.label}</span>
                    {p.fixRunning ? (
                      <button className="btn btn-ghost btn-sm" onClick={() => openProject(p, 'track')}>跟踪进度</button>
                    ) : (
                      <button className="btn btn-ghost btn-sm" onClick={() => openProject(p, 'result')}>查看结果</button>
                    )}
                    {st.key === 'fixed' && latest && (
                      <button
                        className="link-btn"
                        onClick={() => {
                          const base = (latest.repo || p.gitUrl || '').replace(/\.git$/, '').replace(/\/+$/, '')
                          const url = /^https?:\/\//.test(base) ? `${base}/pulls` : ''
                          if (url && window.open(url, '_blank', 'noopener')) return
                          notify('修复分支已推送，请前往码云 PR 页面查看')
                        }}
                      >
                        查看PR
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* 历史扫描记录 */}
          <div className="wizard-panel" style={{ maxWidth: 'none', marginTop: 26 }}>
            <h2>🕘 历史扫描记录</h2>

            {/* 查询条件 */}
            <div className="filter-bar">
              <div className="filter-item">
                <label className="filter-label">项目</label>
                <select
                  className="form-select filter-select"
                  value={filter.project}
                  onChange={(e) => setFilter((f) => ({ ...f, project: e.target.value }))}
                >
                  <option value="">全部项目</option>
                  {options.projects.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="filter-item">
                <label className="filter-label">仓库</label>
                <select
                  className="form-select filter-select"
                  value={filter.repo}
                  onChange={(e) => setFilter((f) => ({ ...f, repo: e.target.value }))}
                >
                  <option value="">全部仓库</option>
                  {options.repos.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="filter-item">
                <label className="filter-label">分支</label>
                <select
                  className="form-select filter-select"
                  value={filter.branch}
                  onChange={(e) => setFilter((f) => ({ ...f, branch: e.target.value }))}
                >
                  <option value="">全部分支</option>
                  {options.branches.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="filter-actions">
                <span className="filter-count">
                  共 {scans.length} 条{filteredScans.length !== scans.length ? ` · 筛选出 ${filteredScans.length} 条` : ''}
                </span>
                <button className="btn btn-ghost btn-sm" onClick={() => setFilter({ project: '', repo: '', branch: '' })}>
                  重置
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="issue-table" style={{ textAlign: 'center' }}>
                <thead>
                  <tr>
                    <th>项目名称</th>
                    <th>仓库地址</th>
                    <th style={{ width: 110 }}>分支名称</th>
                    <th style={{ width: 160 }}>扫描时间</th>
                    <th style={{ width: 88 }}>问题总数</th>
                    <th style={{ width: 220 }}>扫描状态</th>
                    <th style={{ width: 100 }}>修复详情</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredScans.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-3)' }}>
                        没有符合条件的扫描记录
                      </td>
                    </tr>
                  )}
                  {filteredScans.map((s) => (
                    <tr key={s.id}>
                      <td>{s.projectName}</td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{s.repo || '—'}</td>
                      <td><span className="branch-badge">{s.branch}</span></td>
                      <td>{s.time}</td>
                      <td>{['running', 'failed'].includes(scanStateOf(s)) ? '—' : s.total}</td>
                      <td>
                        <span className={`tag ${SCAN_STATE[scanStateOf(s)].cls}`}>
                          {SCAN_STATE[scanStateOf(s)].label}
                        </span>
                        {scanStateOf(s) === 'running' && (
                          <button
                            className="link-btn"
                            style={{ marginLeft: 8 }}
                            onClick={() => {
                              const p = projects.find((x) => x.id === s.projectId)
                              if (p) setActiveProjectId(p.id)
                              setStep(2)
                              setView('wizard')
                              window.scrollTo({ top: 0 })
                            }}
                          >
                            查看扫描进展
                          </button>
                        )}
                        {scanStateOf(s) === 'done' && (
                          <button
                            className="link-btn"
                            style={{ marginLeft: 8 }}
                            onClick={() => {
                              const p = projects.find((x) => x.id === s.projectId)
                              if (p) openProject(p, 'result')
                              else { setActiveProjectId(null); setStep(3); setView('wizard') }
                            }}
                          >
                            查看扫描报告
                          </button>
                        )}
                      </td>
                      <td>
                        <button className="link-btn" onClick={() => setFixDetail(s)}>点击查看</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 修复详情弹窗 */}
        {fixDetail && (() => {
          const fst = fixStateOf(fixDetail)
          const state = scanStateOf(fixDetail)
          const issues = fixDetail.issues?.length ? fixDetail.issues : state === 'done' ? MOCK_ISSUES : []
          const fixedList = issues.filter((i) => (fixDetail.fixedIds || fixedIds).includes(i.id))
          return (
            <Modal
              open
              title="修复详情"
              subtitle={`${fixDetail.projectName} · 🌿 ${fixDetail.branch} · ${fixDetail.id}`}
              onClose={() => setFixDetail(null)}
              width={720}
              footer={
                <>
                  <button className="btn btn-ghost" onClick={() => setFixDetail(null)}>关闭</button>
                  {fst === 'pending' && fixDetail.scanStatus !== 'failed' && (
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        const p = projects.find((x) => x.id === fixDetail.projectId)
                        setFixDetail(null)
                        if (p) openProject(p, 'result')
                        else { setActiveProjectId(null); setStep(3); setView('wizard') }
                      }}
                    >
                      去修复
                    </button>
                  )}
                  {fst === 'fixed' && (
                    <button className="btn btn-primary" onClick={() => { adoptScan(fixDetail); setFixDetail(null) }}>
                      去查看并合并PR
                    </button>
                  )}
                </>
              }
            >
              <div className="detail-grid">
                <div className="detail-item">
                  <span>扫描状态</span>
                  <b>
                    <span className={`tag ${SCAN_STATE[scanStateOf(fixDetail)].cls}`}>
                      {SCAN_STATE[scanStateOf(fixDetail)].label}
                    </span>
                  </b>
                </div>
                <div className="detail-item">
                  <span>修复状态</span>
                  <b><span className={`tag ${FIX_STATUS[fst].cls}`}>{FIX_STATUS[fst].label}</span></b>
                </div>
                <div className="detail-item">
                  <span>看板卡片</span>
                  <b style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{fixDetail.cardNo || '—'}</b>
                </div>
                <div className="detail-item">
                  <span>修复分支</span>
                  <b style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>
                    {fst === 'pending' ? '尚未创建' : `fix/designlint-${String(fixDetail.id).slice(-6).toLowerCase()}`}
                  </b>
                </div>
                <div className="detail-item">
                  <span>已修复问题</span>
                  <b>{issues.length === 0 ? '—' : `${fixedList.length} / ${issues.length}`}</b>
                </div>
                <div className="detail-item">
                  <span>设计规范</span>
                  <b style={{ fontSize: 12.5 }}>{cleanRules(fixDetail.rules)}</b>
                </div>
              </div>

              <div className="detail-sub">已修复问题清单</div>
              {fixedList.length === 0 ? (
                <p className="empty-hint">
                  {state === 'failed'
                    ? '该次扫描失败，未产出问题清单，无法发起修复。'
                    : state === 'running'
                      ? '该次任务仍在扫描中，扫描完成后可查看修复信息。'
                      : '暂无已修复的问题，发起修复后此处会列出本次自动改写的文件。'}
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="issue-table" style={{ textAlign: 'center' }}>
                    <thead>
                      <tr>
                        <th>问题 ID</th>
                        <th>风险等级</th>
                        <th>文件名</th>
                        <th>修复方式</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fixedList.map((i) => (
                        <tr key={i.id}>
                          <td>{i.id}</td>
                          <td><span className={`tag ${i.level}`}>{i.level === 'err' ? '高' : i.level === 'warn' ? '中' : '低'}</span></td>
                          <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{i.file}:{i.line}</td>
                          <td>自动改写为规范令牌</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Modal>
          )
        })()}
      </main>
    )
  }

  /* ---------- 渲染：首次 / 新建 扫描向导 ---------- */
  return (
    <main className="fade-in">
      <div className="page-head container">
        <h1>前端设计规范<span className="grad-text">扫描及修复</span></h1>
        <p>项目级审查 · 全程在网页端完成，无需本地安装任何工具</p>
      </div>

      {projects.length > 0 && (
        <div className="container" style={{ maxWidth: 860, marginBottom: -6 }}>
          <button className="link-btn" onClick={() => setView('list')}>← 返回我的项目</button>
        </div>
      )}

      {/* 步骤条 */}
      <div className="container stepper">
        {STEPS.map((label, i) => {
          const n = i + 1
          return (
            <div
              key={label}
              className={`step-item ${step === n ? 'active' : ''} ${step > n ? 'done' : ''}`}
              onClick={() => (step > n || n === 1) && setStep(n)}
            >
              <span className="dot">{step > n ? '✓' : n}</span>
              {label}
            </div>
          )
        })}
      </div>

      <div className="container" style={{ paddingBottom: 40 }}>
        {/* Step 1 */}
        {step === 1 && (
          <div className="wizard-panel fade-in">
            <h2>📦 仓库信息与设计规范</h2>
            <div className="form-row">
              <label className="form-label"><span className="req">*</span>项目名称</label>
              <input
                className="form-input"
                placeholder="例如：度量平台"
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
              />
            </div>
            <div className="form-row">
              <label className="form-label"><span className="req">*</span>Git 仓库地址</label>
              <input
                className="form-input"
                placeholder="例如：https://gitee.paas.cmbchina.cn/XMB_SPL/ma-platform.git"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
              />
            </div>
            <div className="form-row">
              <label className="form-label"><span className="req">*</span>仓库分支</label>
              <input
                className="form-input"
                placeholder="例如：dev"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              />
            </div>
            {(() => {
              /* 仓库 + 分支唯一性校验：与上次填写相同但项目名称不同时提醒 */
              const norm = (u) => String(u || '').trim().toLowerCase().replace(/\.git$/, '').replace(/\/+$/, '')
              const r = norm(repo)
              const b = branch.trim()
              if (!r || !b) return null
              const hit = scans.find((s) => norm(s.repo) === r && String(s.branch || '').trim() === b)
              if (!hit || !hit.projectName || hit.projectName === projName.trim()) return null
              return (
                <div className="dup-hint fade-in">
                  ⚠️ 该 Git 仓库与分支上次填写时，项目名称为「<b>{hit.projectName}</b>」。同一仓库与分支建议使用相同的项目名称，便于历史扫描记录归类。
                </div>
              )
            })()}
            <div className="form-row">
              <label className="form-label"><span className="req">*</span>选择设计规范</label>
              <select
                className="form-select"
                value={specType}
                onChange={(e) => {
                  setSpecType(e.target.value)
                  if (e.target.value !== 'custom') setFile(null)
                }}
              >
                <option value="leantar">LeanStar 设计规范</option>
                <option value="custom">自定义设计规范</option>
              </select>
              {specType === 'leantar' && (
                <p className="inline-hint" style={{ marginTop: 8 }}>
                  将使用内置的 LeanStar 设计规范进行校验，无需上传文件。
                </p>
              )}
            </div>
            {specType === 'custom' && (
              <div className="form-row">
                <div className="label-row">
                  <label className="form-label"><span className="req">*</span>上传设计规范文件（design.md）</label>
                  <button className="link-btn" onClick={downloadTemplate}>⬇ 下载设计规范模板</button>
                </div>
                <div
                  className={`upload-zone ${dragOver ? 'dragover' : ''}`}
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragOver(false)
                    pickFile(e.dataTransfer.files?.[0])
                  }}
                >
                  <div className="up-icon">📤</div>
                  <div className="up-main">点击或拖拽文件到此区域上传</div>
                  <div className="up-hint">支持上传 .md 格式的设计规范文档</div>
                  {file && <div className="upload-file">✓ {file}</div>}
                </div>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".md"
                  style={{ display: 'none' }}
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />
              </div>
            )}
            <div className="wizard-actions">
              <button className="btn btn-primary" onClick={startScan}>◎ 发起规范扫描任务</button>
            </div>
            {scans.length > 0 && (
              <p className="inline-hint">
                最近一次扫描：{scans[0].time} · {scans[0].branch} · 发现 <b>{scans[0].total}</b> 个问题
              </p>
            )}
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="wizard-panel fade-in">
            <h2>{scanError ? '⚠️ 扫描失败' : '🛰️ 扫描任务进行中'}</h2>
            <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 22 }}>
              正在进行全量扫描…
            </p>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${scanPct}%` }} /></div>
            <div className="progress-meta">
              <span>
                {scanError
                  ? '扫描已中断'
                  : '正在生成扫描报告…'}
              </span>
              <span style={{ fontFamily: 'var(--mono)' }}>{scanPct}%</span>
            </div>
            {scanError && (
              <>
                <div className="error-bar">{scanError}</div>
                <div className="wizard-actions">
                  <button className="btn btn-ghost" onClick={() => { setScanError(''); setStep(1) }}>
                    ← 返回修改仓库信息
                  </button>
                  <button className="btn btn-primary" onClick={() => { setScanError(''); startScan() }}>
                    重试扫描
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="wizard-panel wide fade-in">
            <div className="panel-head">
              <h2>📋 扫描结果</h2>
              <button className="btn btn-ghost btn-sm" onClick={downloadReport}>
                ⬇ 下载扫描报告
              </button>
            </div>
            <div className="result-summary">
              <div className="sum-box"><div className="num grad-text">{MOCK_ISSUES.length}</div><div className="lbl">问题总数</div></div>
              <div className="sum-box"><div className="num" style={{ color: 'var(--err)' }}>{counts.err}</div><div className="lbl">高风险</div></div>
              <div className="sum-box"><div className="num" style={{ color: 'var(--warn)' }}>{counts.warn}</div><div className="lbl">中风险</div></div>
              <div className="sum-box"><div className="num" style={{ color: 'var(--blue-1)' }}>{counts.info}</div><div className="lbl">低风险</div></div>
            </div>
            <div className="issue-filter-bar">
              <div className="filter-chips">
                <button
                  className={`chip ${levelFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setLevelFilter('all')}
                >全部 {MOCK_ISSUES.length}</button>
                <button
                  className={`chip err ${levelFilter === 'err' ? 'active' : ''}`}
                  onClick={() => setLevelFilter('err')}
                >高 {counts.err}</button>
                <button
                  className={`chip warn ${levelFilter === 'warn' ? 'active' : ''}`}
                  onClick={() => setLevelFilter('warn')}
                >中 {counts.warn}</button>
                <button
                  className={`chip info ${levelFilter === 'info' ? 'active' : ''}`}
                  onClick={() => setLevelFilter('info')}
                >低 {counts.info}</button>
              </div>
              <input
                className="issue-search"
                type="text"
                placeholder="搜索文件名或问题ID"
                value={issueQuery}
                onChange={(e) => setIssueQuery(e.target.value)}
              />
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="issue-table" style={{ textAlign: 'center' }}>
                <thead>
                  <tr>
                    <th style={{ width: 36 }}>
                      <input
                        type="checkbox"
                        checked={visibleIssues.length > 0 && visibleIssues.every((i) => selected.has(i.id))}
                        onChange={() =>
                          setSelected((s) => {
                            const allChecked = visibleIssues.length > 0 && visibleIssues.every((i) => s.has(i.id))
                            const next = new Set(s)
                            visibleIssues.forEach((i) => (allChecked ? next.delete(i.id) : next.add(i.id)))
                            return next
                          })
                        }
                      />
                    </th>
                    <th>问题 ID</th>
                    <th>文件名</th>
                    <th>风险等级</th>
                    <th>问题描述</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleIssues.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-3)', padding: '28px 0' }}>
                        没有符合筛选条件的问题
                      </td>
                    </tr>
                  )}
                  {visibleIssues.map((it) => {
                    const fixed = fixedIds.includes(it.id)
                    return (
                      <tr key={it.id}>
                        <td>
                          <input type="checkbox" checked={selected.has(it.id)} onChange={() => toggle(it.id)} disabled={fixed} />
                        </td>
                        <td>{it.id}</td>
                        <td>
                          <span style={{ fontFamily: 'var(--mono)', fontSize: 12.5, color: 'var(--text-1)' }}>{it.file}:{it.line}</span>
                          <br />
                          <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{it.page}</span>
                        </td>
                        <td>
                          <span className={`tag ${it.level}`}>
                            {it.level === 'err' ? '高' : it.level === 'warn' ? '中' : '低'}
                          </span>
                        </td>
                        <td>{it.desc}</td>
                        <td>{fixed ? <span className="tag ok">已修复</span> : <span className="tag info">待修复</span>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="wizard-actions">
              {projects.length > 0 && (
                <button className="btn btn-ghost" onClick={() => setView('list')}>← 返回我的项目</button>
              )}
              <button
                className="btn btn-primary"
                onClick={openFixCard}
                disabled={selected.size === 0 || fixedIds.length === MOCK_ISSUES.length}
              >
                开始修复 ({selected.size}) →
              </button>
            </div>
          </div>
        )}

        {/* Step 4：发起修复（仅展示修复进展） */}
        {step === 4 && (
          <div className="wizard-panel fade-in">
            <h2>
              🩹 发起修复
              {fixCard && <span className="card-no-badge">看板卡片 {fixCard}</span>}
            </h2>
            <p className="panel-desc">
              已将 {fixTotal} 个问题提交自动修复，commit 信息将关联看板卡片 {fixCard || '—'}，请稍候…
            </p>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${fixPct}%` }} /></div>
            <div className="progress-meta">
              <span>{fixPct >= 100 ? '✅ 修复完成，正在生成结果…' : '正在自动修复并提交…'}</span>
              <span style={{ fontFamily: 'var(--mono)' }}>{fixPct}%</span>
            </div>
            <div className="wizard-actions">
              <button className="btn btn-ghost" onClick={() => setView('list')} disabled={!projects.length}>
                ← 返回我的项目
              </button>
              <button className="btn btn-primary" disabled={fixPct < 100} onClick={() => setStep(5)}>
                查看修复结果 →
              </button>
            </div>
          </div>
        )}

        {/* Step 5：查看修复结果 */}
        {step === 5 && (
          <div className="wizard-panel fade-in">
            <h2>
              ✅ 修复结果
              {fixCard && <span className="card-no-badge">看板卡片 {fixCard}</span>}
            </h2>

            <div className="fix-result">
              <div className="fix-result-item">
                <span>修复完成</span>
                <b style={{ color: 'var(--ok)' }}>{fixTotal} 个问题</b>
              </div>
              <div className="fix-result-item">
                <span>修复分支</span>
                <b style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{fixBranch || '—'}</b>
              </div>
              <div className="fix-result-item">
                <span>PR 状态</span>
                <b>已提交，等待评审合入</b>
              </div>
              <div className="fix-result-item">
                <span>commit 关联</span>
                <b style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{fixCard || '—'}</b>
              </div>
            </div>

            <div className="detail-sub" style={{ marginTop: 22 }}>已修复问题清单</div>
            <div style={{ overflowX: 'auto' }}>
              <table className="issue-table" style={{ textAlign: 'center' }}>
                <thead>
                  <tr>
                    <th style={{ width: 96 }}>问题 ID</th>
                    <th style={{ width: 88 }}>风险等级</th>
                    <th style={{ width: 300 }}>文件名</th>
                    <th>问题描述</th>
                  </tr>
                </thead>
                <tbody>
                  {fixedIssues.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '26px 0', color: 'var(--text-3)' }}>
                        暂无已修复的问题
                      </td>
                    </tr>
                  )}
                  {fixedIssues.map((it) => (
                    <tr key={it.id}>
                      <td>{it.id}</td>
                      <td>
                        <span className={`tag ${it.level}`}>
                          {it.level === 'err' ? '高' : it.level === 'warn' ? '中' : '低'}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{it.file}:{it.line}</td>
                      <td>{it.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="wizard-actions">
              <button className="btn btn-ghost" onClick={() => { setStep(1); setFile(null); setRepo(''); setBranch('') }}>
                开始新一轮扫描
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const base = (repo || '').replace(/\.git$/, '').replace(/\/+$/, '')
                  const url = /^https?:\/\//.test(base) ? `${base}/pulls` : ''
                  if (url && window.open(url, '_blank', 'noopener')) return
                  notify('修复分支已推送，请前往码云 PR 页面查看')
                }}
              >
                跳转码云查看PR
              </button>
            </div>
          </div>
        )}
      </div>

        {/* 第 4 步：填写看板卡片编号后发起修复 */}
        <Modal
          open={fixCardOpen}
          title="开始修复"
          subtitle="请填写本次修复关联的看板卡片编号，修复完成后结果会自动关联到 commit 信息"
          onClose={() => setFixCardOpen(false)}
          width={520}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setFixCardOpen(false)}>取消</button>
              <button className="btn btn-primary" onClick={confirmFixCard}>
                确认并开始修复 ({[...selected].filter((id) => !fixedIds.includes(id)).length}) →
              </button>
            </>
          }
        >
          <div className="card-no-summary">
            <div>
              <span className="cns-lbl">本次修复问题</span>
              <b>{[...selected].filter((id) => !fixedIds.includes(id)).length} 个</b>
            </div>
            <div>
              <span className="cns-lbl">高风险</span>
              <b style={{ color: 'var(--err)' }}>
                {MOCK_ISSUES.filter((i) => selected.has(i.id) && !fixedIds.includes(i.id) && i.level === 'err').length} 个
              </b>
            </div>
            <div>
              <span className="cns-lbl">关联分支</span>
              <b style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{branch || '—'}</b>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: 18 }}>
            <label className="form-label"><span className="req">*</span>看板卡片编号</label>
            <input
              className={`form-input ${cardErr ? 'has-err' : ''}`}
              autoFocus
              value={cardNo}
              placeholder="例如：RC-1024、DESIGN-88、1234"
              onChange={(e) => { setCardNo(e.target.value); setCardErr('') }}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmFixCard() }}
            />
            {cardErr ? (
              <p className="field-err">⚠ {cardErr}</p>
            ) : (
              <p className="field-hint">编号用于填写修复 PR 的 commit 信息。</p>
            )}
          </div>
        </Modal>
    </main>
  )
}
