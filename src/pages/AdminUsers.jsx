import { useMemo, useState } from 'react'

/* 用户明细演示数据：来源区分插件端 / 项目级 */
const USERS = [
  { name: '吴品杰', no: 'A12035', org: '零售科技部 / 平台研发组', first: '2025-03-14 09:20', last: '2026-11-18 10:24', source: 'plugin', issues: 412, fixed: 376, loc: 1832, prc: 18, prm: 14 },
  { name: '李思远', no: 'B08712', org: '零售科技部 / 应用开发一组', first: '2025-06-02 14:05', last: '2026-11-18 09:47', source: 'plugin', issues: 286, fixed: 240, loc: 1145, prc: 12, prm: 9 },
  { name: '王芳', no: 'C31056', org: '数字化中心 / 前端组', first: '2025-09-18 10:41', last: '2026-11-17 18:32', source: 'plugin', issues: 198, fixed: 171, loc: 856, prc: 10, prm: 8 },
  { name: '陈皓', no: 'A09277', org: '零售科技部 / 平台研发组', first: '2025-04-27 16:33', last: '2026-11-17 15:08', source: 'plugin', issues: 335, fixed: 298, loc: 1502, prc: 15, prm: 12 },
  { name: '赵敏', no: 'D45321', org: '数字化中心 / 测试组', first: '2026-01-08 11:12', last: '2026-11-16 20:15', source: 'plugin', issues: 87, fixed: 64, loc: 312, prc: 5, prm: 3 },
  { name: '孙磊', no: 'B22340', org: '零售科技部 / 应用开发二组', first: '2026-02-19 13:47', last: '2026-11-16 11:43', source: 'plugin', issues: 46, fixed: 31, loc: 168, prc: 3, prm: 2 },
  { name: '周晓芸', no: 'C17892', org: '数字化中心 / 前端组', first: '2026-08-30 15:26', last: '2026-11-15 16:27', source: 'plugin', issues: 29, fixed: 22, loc: 104, prc: 2, prm: 1 },
  { name: '郑凯', no: 'E06411', org: '渠道科技部 / 门店研发组', first: '2026-11-12 09:02', last: '2026-11-14 09:12', source: 'plugin', issues: 12, fixed: 5, loc: 26, prc: 1, prm: 0 },
  { name: '吴品杰', no: 'A12035', org: '零售科技部 / 平台研发组', first: '2025-11-20 10:05', last: '2026-11-18 11:02', source: 'project', issues: 268, fixed: 245, loc: 1276, prc: 14, prm: 11 },
  { name: '刘洋', no: 'A33718', org: '零售科技部 / 应用开发三组', first: '2026-03-11 09:58', last: '2026-11-18 09:30', source: 'project', issues: 143, fixed: 121, loc: 634, prc: 9, prm: 7 },
  { name: '张伟', no: 'B10546', org: '零售科技部 / 应用开发一组', first: '2026-05-06 14:22', last: '2026-11-17 17:55', source: 'project', issues: 96, fixed: 80, loc: 418, prc: 6, prm: 5 },
  { name: '赵敏', no: 'D45321', org: '数字化中心 / 测试组', first: '2026-10-15 16:40', last: '2026-11-17 14:21', source: 'project', issues: 38, fixed: 27, loc: 139, prc: 3, prm: 2 },
  { name: '王芳', no: 'C31056', org: '数字化中心 / 前端组', first: '2026-09-25 11:19', last: '2026-11-16 19:08', source: 'project', issues: 64, fixed: 52, loc: 273, prc: 5, prm: 4 },
  { name: '李思远', no: 'B08712', org: '零售科技部 / 应用开发一组', first: '2026-07-13 10:54', last: '2026-11-15 10:36', source: 'project', issues: 57, fixed: 45, loc: 228, prc: 4, prm: 3 },
  { name: '黄丽', no: 'E27184', org: '渠道科技部 / 电商研发组', first: '2026-11-10 09:31', last: '2026-11-15 10:36', source: 'project', issues: 15, fixed: 6, loc: 31, prc: 1, prm: 0 },
  { name: '周晓芸', no: 'C17892', org: '数字化中心 / 前端组', first: '2026-10-28 15:36', last: '2026-11-13 16:02', source: 'project', issues: 22, fixed: 18, loc: 92, prc: 2, prm: 1 },
]

export default function AdminUsers({ onBack, notify }) {
  const [q, setQ] = useState('')            // 用户名 / 工号
  const [org, setOrg] = useState('')        // 所属组织机构
  const [source, setSource] = useState('')  // 用户来源：plugin | project | ''
  const [firstStart, setFirstStart] = useState('')  // 首次使用时间-起（YYYY-MM-DD）
  const [firstEnd, setFirstEnd] = useState('')      // 首次使用时间-止（YYYY-MM-DD）

  const orgOptions = useMemo(() => [...new Set(USERS.map((u) => u.org))], [])

  const filtered = USERS.filter((u) => {
    const kw = q.trim().toLowerCase()
    const matchQ = !kw || u.name.includes(kw) || u.no.toLowerCase().includes(kw)
    const matchOrg = !org || u.org === org
    const matchSource = !source || u.source === source
    const day = (u.first || '').slice(0, 10)
    const matchFirst = (!firstStart || day >= firstStart) && (!firstEnd || day <= firstEnd)
    return matchQ && matchOrg && matchSource && matchFirst
  })

  /* 导出当前筛选结果的明细 CSV（带 BOM，Excel 打开中文不乱码） */
  const exportCsv = () => {
    const header = '用户名,工号,所属组织机构,首次使用时间,最后使用时间,扫描问题数,修复问题数,生成代码行数,提交PR数,接受PR数,用户来源'
    const rows = filtered.map((u) =>
      [u.name, u.no, u.org, u.first, u.last, u.issues, u.fixed, u.loc, u.prc, u.prm, u.source === 'plugin' ? '插件端' : '项目级']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    const blob = new Blob(['\ufeff' + [header, ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `用户明细-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(a.href)
    notify(`已导出 ${filtered.length} 条用户明细`)
  }

  return (
    <main className="fade-in">
      <div className="page-head container" style={{ paddingBottom: 0 }}>
        <button className="link-btn" style={{ fontSize: 14 }} onClick={onBack}>← 返回运营后台</button>
      </div>
      <div className="page-head container">
        <h1>用户明细 · <span className="grad-text">插件端 / 项目级</span></h1>
        <p>平台用户的使用明细，支持按来源、组织机构、首次使用时间与关键字查询</p>
      </div>

      <div className="container admin-page">
        <div className="admin-card">
          {/* 查询条件 */}
          <div className="filter-bar">
            <div className="filter-item">
              <label className="filter-label">用户名 / 工号</label>
              <input
                className="form-input"
                style={{ width: 180 }}
                placeholder="搜索用户名或工号"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label className="filter-label">组织机构</label>
              <select className="form-select filter-select" value={org} onChange={(e) => setOrg(e.target.value)}>
                <option value="">全部机构</option>
                {orgOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="filter-item">
              <label className="filter-label">用户来源</label>
              <select className="form-select filter-select" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="">全部来源</option>
                <option value="plugin">插件端</option>
                <option value="project">项目级</option>
              </select>
            </div>
            <div className="filter-item">
              <label className="filter-label">首次使用时间</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="date"
                  className="form-input"
                  style={{ width: 145 }}
                  value={firstStart}
                  onChange={(e) => setFirstStart(e.target.value)}
                />
                <span style={{ color: 'var(--text-3)' }}>至</span>
                <input
                  type="date"
                  className="form-input"
                  style={{ width: 145 }}
                  value={firstEnd}
                  onChange={(e) => setFirstEnd(e.target.value)}
                />
              </div>
            </div>
            <div className="filter-actions">
              <span className="filter-count">
                共 {USERS.length} 人（插件端 {USERS.filter((u) => u.source === 'plugin').length} · 项目级 {USERS.filter((u) => u.source === 'project').length}）
                {filtered.length !== USERS.length ? ` · 筛选出 ${filtered.length} 人` : ''}
              </span>
              <button className="btn btn-primary btn-sm" onClick={exportCsv}>⬇ 导出明细</button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setQ(''); setOrg(''); setSource(''); setFirstStart(''); setFirstEnd('') }}
              >
                重置
              </button>
            </div>
          </div>

          {/* 用户列表 */}
          <div style={{ overflowX: 'auto' }}>
            <table className="issue-table" style={{ textAlign: 'center' }}>
              <thead>
                <tr>
                  <th>用户名</th>
                  <th>工号</th>
                  <th>所属组织机构</th>
                  <th>首次使用时间</th>
                  <th>最后使用时间</th>
                  <th>扫描问题数</th>
                  <th>修复问题数</th>
                  <th>生成代码行数</th>
                  <th>提交PR数</th>
                  <th>接受PR数</th>
                  <th>用户来源</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-3)' }}>
                      没有符合条件的用户
                    </td>
                  </tr>
                )}
                {filtered.map((u, i) => (
                  <tr key={`${u.no}-${u.source}-${i}`}>
                    <td>{u.name}</td>
                    <td style={{ fontFamily: 'var(--mono)' }}>{u.no}</td>
                    <td>{u.org}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{u.first}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{u.last}</td>
                    <td>{u.issues}</td>
                    <td style={{ color: 'var(--ok)' }}>{u.fixed}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{u.loc.toLocaleString()}</td>
                    <td>{u.prc}</td>
                    <td style={{ color: 'var(--blue-1)' }}>{u.prm}</td>
                    <td>
                      <span className={`tag ${u.source === 'plugin' ? 'info' : 'ok'}`}>
                        {u.source === 'plugin' ? '插件端' : '项目级'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  )
}
