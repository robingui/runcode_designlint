import { products, skillGroups, skillTotal } from '../data.js'

const skillGroupCount = skillGroups.length

export default function Overview({ onNavigate }) {
  return (
    <main className="fade-in page-home">
      {/* Hero */}
      <section className="hero ov-hero">
        <div className="container">
          <div className="hero-badge">RunCode · 前端开发提效工具集</div>
          <h1 className="hero-title">
            让前端开发
            <br />
            <span className="grad-text">更专业高效地完成</span>
          </h1>
          <p className="hero-sub">
            RunCode 聚焦前端开发提效，用规范审查、智能改码与专项技能三套能力，
            覆盖从设计规范落地、新页面开发、日常页面修改到框架迁移与重构的完整链路。
          </p>
          <div className="hero-stats">
            <div>
              <div className="stat-num">3</div>
              <div className="stat-label">大核心能力</div>
            </div>
            <div>
              <div className="stat-num">{skillTotal}</div>
              <div className="stat-label">个专项 Skills</div>
            </div>
            <div>
              <div className="stat-num">{skillGroupCount}</div>
              <div className="stat-label">类应用场景</div>
            </div>
          </div>
        </div>
      </section>

      {/* 三大能力产品 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Capabilities</div>
            <h2 className="section-title">三大能力，覆盖前端开发全链路</h2>
            <p className="section-desc">
              从设计规范落地、日常智能改码，到迁移与重构的专项任务，RunCode 提供成套解决方案
            </p>
          </div>
          <div className="ov-product-grid">
            {products.map((p) => (
              <article className={'ov-product-card ov-pc-' + p.no} key={p.key}>
                <span className="ov-pc-no">{p.no}</span>
                <span className="ov-pc-tag">{p.tag}</span>
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <ul className="ov-pc-feats">
                  {p.feats.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <button className="btn btn-ghost btn-sm" onClick={() => onNavigate(p.key)}>
                  查看能力 →
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Skills 概览 */}
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Skills Library</div>
            <h2 className="section-title">{skillTotal} 个 Skills，<span className="grad-text">三类专项场景</span></h2>
            <p className="section-desc">沉淀成熟工程经验，让重复的专项任务一键完成</p>
          </div>
          <div className="ov-skill-grid">
            {skillGroups.map((g) => (
              <div className="ov-skill-group" key={g.no}>
                <div className="ov-sg-head">
                  <span className="ov-sg-no">{g.no}</span>
                  <h4>{g.title}</h4>
                  <span className="ov-sg-count">{g.count} 个</span>
                </div>
                <p className="ov-sg-summary">{g.summary}</p>
                <div className="ov-sg-tags">
                  {g.skills.map((s) => <span key={s.name}>{s.title}</span>)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 38 }}>
            <button className="btn btn-primary" onClick={() => onNavigate('skills')}>
              浏览全部 Skills →
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
