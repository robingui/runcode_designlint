import { products, skillGroups, skillTotal, frontendAgents } from '../data.js'

const skillGroupCount = skillGroups.length
const AGENT_ACCENTS = ['blue', 'purple', 'green']

function hasAgentFields(a) {
  return (
    a &&
    typeof a.no === 'string' && a.no.trim() !== '' &&
    typeof a.tag === 'string' && a.tag.trim() !== '' &&
    typeof a.name === 'string' && a.name.trim() !== '' &&
    typeof a.desc === 'string' && a.desc.trim() !== '' &&
    Array.isArray(a.feats) && a.feats.length > 0 &&
    a.feats.every((f) => typeof f === 'string' && f.trim() !== '') &&
    typeof a.cta === 'string' && a.cta.trim() !== '' &&
    typeof a.target === 'string' && a.target.trim() !== ''
  )
}

export default function Overview({ onNavigate }) {
  const agents = (Array.isArray(frontendAgents) ? frontendAgents : [])
    .filter(hasAgentFields)
    .map((a) => ({
      ...a,
      accent: AGENT_ACCENTS.includes(a.accent) ? a.accent : 'blue',
    }))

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

      {/* 前端 Agent 概览区 */}
      {agents.length > 0 && (
        <section id="ov-agents" className="section ov-agents" aria-labelledby="ov-agents-title">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">Frontend Agents</div>
              <h2 id="ov-agents-title" className="section-title">前端 Agent 概览</h2>
              <p className="section-desc">
                覆盖规范审查修复、页面编码与专项任务的前端 Agent，直接在真实项目中产出可交付结果。
              </p>
            </div>
            <ul className="ov-agent-grid" role="list">
              {agents.map((a) => (
                <li className="ov-agent-item" key={a.target}>
                  <article className={`ov-agent-card ov-agent-${a.accent}`}>
                    <span className="ov-agent-no" aria-hidden="true">{a.no}</span>
                    <span className="ov-agent-tag">{a.tag}</span>
                    <h3 className="ov-agent-name">{a.name}</h3>
                    <p className="ov-agent-desc">{a.desc}</p>
                    <ul className="ov-agent-feats" role="list">
                      {a.feats.map((f, i) => (
                        <li key={`${a.target}-${i}`}>{f}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm ov-agent-cta"
                      onClick={() => onNavigate(a.target)}
                    >
                      {a.cta}
                      <span aria-hidden="true">→</span>
                    </button>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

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
