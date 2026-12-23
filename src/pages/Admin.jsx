import { useMemo } from 'react'

/* ---------- 演示数据 ---------- */
const WEEK = ['11-01', '11-02', '11-03', '11-04', '11-05', '11-06', '11-07']
const PLUGIN_TREND = [312, 402, 386, 471, 528, 604, 659]      // 插件端每日检测问题数
const SCAN_TREND = [12, 15, 11, 19, 22, 17, 24]               // 项目级每日扫描任务数

const LEVEL_DIST = [
  { label: '高风险', cls: 'err', pct: 34 },
  { label: '中风险', cls: 'warn', pct: 42 },
  { label: '低风险', cls: 'info', pct: 24 },
]

const FIX_FUNNEL = [
  { label: '待修复', n: 86, pct: 42 },
  { label: '已修复（已提交 PR）', n: 79, pct: 38 },
  { label: '已采纳（已合并 PR）', n: 41, pct: 20 },
]

const ACTIVITIES = [
  { t: '2 分钟前', who: '吴品杰', what: '在插件端对「度量平台」完成 6 个问题的批量修复' },
  { t: '18 分钟前', who: '李思远', what: '对仓库 ma-platform 发起扫描任务（分支 dev）' },
  { t: '42 分钟前', who: '王芳', what: '插件端 v1.2.0 检测到 29 个高风险问题并高亮定位' },
  { t: '1 小时前', who: '陈皓', what: '扫描记录 DESIGN.md 之外的背景色 已采纳（已合并 PR）' },
  { t: '2 小时前', who: '赵敏', what: '新建扫描任务「自助分析」并完成全量扫描' },
  { t: '3 小时前', who: '孙磊', what: '在插件端安装 v1.2.0 并绑定团队空间' },
]

const readLS = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}

export default function Admin({ notify, onOpenUsers }) {
  const projects = useMemo(() => readLS('rcdl_projects'), [])
  const scans = useMemo(() => readLS('rcdl_scans'), [])

  const scanCount = 200 + scans.length          // 演示基数 + 本地真实数据
  const projectCount = 36 + projects.length
  const issueTotal = 6208

  const rank = useMemo(() => {
    const base = [
      { name: '度量平台', repo: 'XMB_SPL/ma-platform', branch: 'dev', scans: 28, issues: 402, fixed: 351 },
      { name: '购物车服务', repo: 'XMB_SPL/order-card', branch: 'master', scans: 21, issues: 268, fixed: 240 },
      { name: '指标地图', repo: 'XMB_SPL/indicator-map', branch: 'main', scans: 17, issues: 196, fixed: 158 },
      { name: '登录服务', repo: 'AUTH/login-form', branch: 'dev', scans: 12, issues: 121, fixed: 109 },
    ]
    return base.concat(
      projects.slice(0, 3).map((p) => ({
        name: p.name, repo: (p.gitUrl || '').replace(/^https?:\/\/[^/]+\//, ''),
        branch: p.branch, scans: 1, issues: p.severe || 0, fixed: 0,
      }))
    )
  }, [projects])

  const maxPlugin = Math.max(...PLUGIN_TREND)
  const maxScan = Math.max(...SCAN_TREND)

  return (
    <main className="fade-in">
      <div className="page-head container">
        <h1>运营后台 · <span className="grad-text">平台使用全景</span></h1>
        <p>插件端与项目级审查的运营数据一目了然，助力团队推广与效率度量</p>
      </div>

      <div className="container admin-page">
        {/* 核心指标 */}
        <div className="stat-row">
          <StatCard
            label="累计用户" num="2,318" unit="人" delta="+126 本周"
            hint="点击查看明细"
            onClick={onOpenUsers}
          />
          <StatCard label="插件下载数" num="6,036" unit="次" delta="+384 本周" />
          <StatCard label="扫描仓库" num={String(projectCount)} unit="个" delta="+5 本周" />
          <StatCard label="扫描任务" num={scanCount.toLocaleString()} unit="次" delta="+114 本周" />
          <StatCard label="累计检测问题" num="21,470" unit="个" delta="+2,964 本周" />
          <StatCard label="累计修复问题" num={issueTotal.toLocaleString()} unit="个" delta="+458 本周" />
        </div>

        {/* 趋势图 */}
        <div className="admin-two-col">
          <ChartCard
            title="插件端 · 近 7 日检测问题趋势"
            sub={`单位：个 · 峰值 ${maxPlugin}`}
            data={PLUGIN_TREND} labels={WEEK} max={maxPlugin} cls="blue"
          />
          <ChartCard
            title="项目级 · 近 7 日扫描任务趋势"
            sub={`单位：次 · 峰值 ${maxScan}`}
            data={SCAN_TREND} labels={WEEK} max={maxScan} cls="purple"
          />
        </div>

        {/* 插件端 + 项目级运营信息 */}
        <div className="admin-two-col">
          <div className="admin-card">
            <div className="ac-head">
              <h3>🧩 插件端运营</h3>
              <span className="ac-sub">日活 1,209 人 · 周活 2,044 人</span>
            </div>
            <LevelDistBlock />
            <FixFunnelBlock />
          </div>

          <div className="admin-card">
            <div className="ac-head">
              <h3>📦 项目级运营</h3>
              <span className="ac-sub">平均扫描时长 42s · 自动修复成功率 91%</span>
            </div>
            <LevelDistBlock />
            <FixFunnelBlock />
            <div className="dist-block">
              <div className="dist-title">扫描 Top 项目</div>
              <table className="issue-table" style={{ textAlign: 'center' }}>
                <thead>
                  <tr><th>项目</th><th>仓库 / 分支</th><th>扫描次数</th><th>发现问题</th><th>已修复</th></tr>
                </thead>
                <tbody>
                  {rank.map((r) => (
                    <tr key={r.name}>
                      <td>{r.name}</td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{r.repo} · {r.branch}</td>
                      <td>{r.scans}</td>
                      <td>{r.issues}</td>
                      <td style={{ color: 'var(--ok)' }}>{r.fixed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 最近活动 */}
        <div className="admin-card">
          <div className="ac-head">
            <h3>🕘 最近活动</h3>
            <button className="link-btn" onClick={() => notify('完整活动日志（演示环境）')}>查看全部 →</button>
          </div>
          <div className="act-list">
            {ACTIVITIES.map((a, i) => (
              <div className="act-item" key={i}>
                <span className="act-dot" />
                <div className="act-body">
                  <b>{a.who}</b> {a.what}
                </div>
                <span className="act-time">{a.t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}

/* 检测问题分级分布（插件端 / 项目级运营卡共用） */
function LevelDistBlock() {
  return (
    <div className="dist-block">
      <div className="dist-title">检测问题分级分布</div>
      {LEVEL_DIST.map((d) => (
        <div className="dist-row" key={d.label}>
          <span className={`tag ${d.cls}`}>{d.label}</span>
          <div className="dr-track"><div className={`dr-fill lv-${d.cls}`} style={{ width: `${d.pct}%` }} /></div>
          <span className="dr-val">{d.pct}%</span>
        </div>
      ))}
    </div>
  )
}

/* 修复流转分布（累计）（插件端 / 项目级运营卡共用） */
function FixFunnelBlock() {
  return (
    <div className="dist-block">
      <div className="dist-title">修复流转分布（累计）</div>
      {FIX_FUNNEL.map((f) => (
        <div className="dist-row" key={f.label}>
          <span className="dr-label" style={{ width: 150 }}>{f.label}</span>
          <div className="dr-track"><div className="dr-fill" style={{ width: `${f.pct}%` }} /></div>
          <span className="dr-val">{f.n} 个 · {f.pct}%</span>
        </div>
      ))}
    </div>
  )
}

function StatCard({ label, num, unit, delta, onClick, hint }) {
  return (
    <div
      className={`stat-card ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
      title={onClick ? '点击查看明细' : undefined}
    >
      <span className="sc-label">{label}</span>
      <div className="sc-num">{num}<small>{unit}</small></div>
      <span className="sc-delta">{hint ? `${delta} · ${hint} →` : delta}</span>
    </div>
  )
}

function ChartCard({ title, sub, data, labels, max, cls }) {
  return (
    <div className="admin-card">
      <div className="ac-head">
        <h3>{title}</h3>
        <span className="ac-sub">{sub}</span>
      </div>
      <div className="bar-chart">
        {data.map((n, i) => (
          <div className="bc-col" key={i}>
            <span className="bc-val">{n}</span>
            <div
              className={`bc-bar ${cls}`}
              style={{ height: `${Math.round((n / max) * 100)}%` }}
              title={`${labels[i]}：${n}`}
            />
            <span className="bc-label">{labels[i]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
