export default function DesignLint({ onNavigate }) {
  const flow = [
    { n: 1, t: '填写 Git 仓库信息', d: '填写项目 git 仓库信息并选择设计规范' },
    { n: 2, t: '发起扫描任务', d: '对项目进行全量规范扫描' },
    { n: 3, t: '查看扫描结果', d: '问题清单、严重级别与定位' },
    { n: 4, t: '发起修复', d: '填写看板卡片编号，发起自动修复' },
    { n: 5, t: '查看修复结果', d: '修复结果、PR 与已修复问题清单' },
  ]

  return (
    <main className="fade-in page-home">
      <div className="page-head container">
        <h1>RunCode-<span className="grad-text">DesignLint</span></h1>
        <p>让每一行代码都符合设计规范</p>
      </div>

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge">📍 智能化前端设计规范审查平台</div>
          <h1 className="hero-title">
            让每一行代码都
            <br />
            <span className="grad-text">符合设计规范</span>
          </h1>
          <p className="hero-sub">
            RunCode-DesignLint 是一款专业的前端设计规范审查工具，不仅支持对整个项目进行全量审查，
            还支持通过插件端对单个页面进行实时检测，并自动修复发现的问题，帮助团队统一设计标准，提升代码质量与协作效率。
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => onNavigate('project')}>
              🎙 项目级审查
            </button>
            <button className="btn btn-ghost" onClick={() => onNavigate('plugin')}>
              🧩 插件端检测
            </button>
          </div>
        </div>
      </section>

      {/* 双通道能力 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">双通道</div>
            <h2 className="section-title">网页端 + 插件端，前后夹击规范问题</h2>
            <p className="section-desc">项目级做全量兜底审查与批量修复，插件端做到"打开页面即检测"</p>
          </div>
          <div className="mode-grid">
            <div className="mode-card">
              <span className="mode-tag blue">网页端</span>
              <h3>项目级全量审查</h3>
              <p>关联 Git 仓库与分支、上传设计规范，即可发起全量扫描，零本地配置，设计与测试角色也能参与。</p>
              <ul className="mode-feats">
                <li>填写仓库信息，一键发起扫描任务</li>
                <li>问题清单按风险分级，支持筛选与搜索</li>
                <li>批量自动修复，结果以 PR 回流仓库</li>
              </ul>
              <button className="btn btn-primary btn-sm" onClick={() => onNavigate('project')}>
                前往项目级审查 →
              </button>
            </div>
            <div className="mode-card">
              <span className="mode-tag cyan">插件端</span>
              <h3>页面级实时检测</h3>
              <p>在浏览器中打开任意页面即自动检测，问题元素框选高亮，支持单页一键修复并即时生效。</p>
              <ul className="mode-feats">
                <li>Chrome / Edge 浏览器插件</li>
                <li>颜色 / 字体 / 间距 / 圆角规范一起查</li>
                <li>勾选问题批量修复，即时生效</li>
              </ul>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('plugin')}>
                查看插件端能力 →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 五步流程 */}
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Workflow</div>
            <h2 className="section-title">五步完成一次规范治理</h2>
            <p className="section-desc">从扫描到修复到 PR 合并，全程留痕、可追溯</p>
          </div>
          <div className="flow-wrap">
            {flow.map((s) => (
              <div className="flow-step" key={s.n}>
                <div className="flow-num">{s.n}</div>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <button className="btn btn-primary" onClick={() => onNavigate('project')}>
              前往网页端使用
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
