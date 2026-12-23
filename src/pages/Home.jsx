export default function Home({ onNavigate }) {
  const flow = [
    { n: 1, t: '填写 Git 仓库信息', d: '填写项目 git 仓库信息并选择设计规范' },
    { n: 2, t: '发起扫描任务', d: '对项目进行全量规范扫描' },
    { n: 3, t: '查看扫描结果', d: '问题清单、严重级别与定位' },
    { n: 4, t: '发起修复', d: '填写看板卡片编号，发起自动修复' },
    { n: 5, t: '查看修复结果', d: '修复结果、PR 与已修复问题清单' },
  ]

  return (
    <main className="fade-in page-home">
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
              ⛶ 插件端下载
            </button>
          </div>
        </div>
      </section>

      {/* 两种审查模式 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Two Modes</div>
            <h2 className="section-title">两种审查模式，<span className="grad-text">满足不同场景</span></h2>
            <p className="section-desc">
              无论是进行全量项目检查，还是针对单个页面，RunCode-DesignLint 都能胜任。
            </p>
          </div>
          <div className="mode-grid">
            <div className="mode-card">
              <span className="mode-tag blue">PROJECT-LEVEL</span>
              <h3>
                项目级审查 <span className="card-suffix">· 网页端一键操作</span>
              </h3>
              <p>
                通过网页端对整个前端项目进行全面审查，可直接关联 Git 仓库并上传设计规范，快速启动全量扫描与自动修复功能。
                适用于项目交付前检查、技术评审、规范巡检等多种场景。
              </p>
              <ul className="mode-feats">
                <li>5 步引导式流程，上手零成本</li>
                <li>全量扫描：颜色 / 字体 / 间距 / 圆角 / 组件规范</li>
                <li>问题分级（高 / 中 / 低）与代码定位</li>
                <li>输出审查报告，一键发起自动修复并提交 PR</li>
              </ul>
              <button className="btn btn-primary" onClick={() => onNavigate('project')}>
                立即体验 →
              </button>
            </div>
            <div className="mode-card">
              <span className="mode-tag cyan">PLUGIN</span>
              <h3>
                插件端审查 <span className="card-suffix">· 单页面实时检测</span>
              </h3>
              <p>
                安装浏览器插件，即可在页面上实时检测设计规范问题，即扫即现，精准高亮定位每个问题，并支持问题批量自动修复。
                适用于日常开发、代码审查等多种场景。
              </p>
              <ul className="mode-feats">
                <li>打开页面即检测，无需发起任务</li>
                <li>单页面扫描：颜色 / 字体 / 间距 / 圆角 / 组件规范</li>
                <li>精准高亮每个问题元素并进行问题分级</li>
                <li>支持问题批量自动修复并提交 PR</li>
              </ul>
              <button className="btn btn-ghost" onClick={() => onNavigate('plugin')}>
                查看下载入口 →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 项目级流程预览 */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">How it works</div>
            <h2 className="section-title">
              项目级审查：<span className="grad-text">5 步</span>完成闭环
            </h2>
            <p className="section-desc">从选择设计规范到查看修复结果，整个流程都可以在网页端直接完成。</p>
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
