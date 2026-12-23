import { useState } from 'react'
import { skillGroups, skillTotal } from '../data.js'

export default function Skills({ notify }) {
  const [active, setActive] = useState('all')
  const shown = active === 'all' ? skillGroups : skillGroups.filter((g) => g.no === active)

  return (
    <main className="fade-in">
      <div className="page-head container">
        <h1>{skillTotal} 个 <span className="grad-text">专项 Skills</span></h1>
        <p>覆盖迁移、组件库适配与代码重构的前端工程能力集</p>
      </div>

      <section className="section" style={{ paddingTop: 30 }}>
        <div className="container">
          <div className="skills-intro">
            每个 Skill 对应一个真实的前端工程场景。迁移与重构类技能会先给出方案或量化分析，
            确认后再落地；组件库类技能绑定专属 npm 包，专库专用。
          </div>

          {/* 分类筛选 */}
          <div className="skills-filter">
            <button
              className={'skills-filter-chip' + (active === 'all' ? ' active' : '')}
              onClick={() => setActive('all')}
            >
              全部 <span>{skillTotal}</span>
            </button>
            {skillGroups.map((g) => (
              <button
                key={g.no}
                className={'skills-filter-chip' + (active === g.no ? ' active' : '')}
                onClick={() => setActive(g.no)}
              >
                {g.title} <span>{g.count}</span>
              </button>
            ))}
          </div>

          <div className="skills-groups">
            {shown.map((g) => (
              <section className="skill-group" key={g.no}>
                <div className="skill-group-head">
                  <span className="sg-no">{g.no}</span>
                  <div className="sg-title-wrap">
                    <h2>
                      {g.title}
                      <a href="#" className="sg-manual" onClick={(e) => e.preventDefault()}>使用手册 ↗</a>
                    </h2>
                    <p>{g.summary}</p>
                  </div>
                  <span className="sg-count">{g.count} 个技能</span>
                </div>
                <div className={'skill-cards' + (g.skills.length === 5 ? ' skill-cards-five' : g.skills.length === 2 ? ' skill-cards-two' : '')}>
                  {g.skills.map((s) => (
                    <article
                      className={'skill-card' + (s.primary ? ' skill-card-primary' : '')}
                      key={s.name}
                      onClick={() => notify(`查看 Skill：${s.name}（演示环境）`)}
                    >
                      {s.primary && <span className="skill-primary-tag">核心技能</span>}
                      <div className="skill-card-head">
                        <div className="skill-card-icon">{s.primary ? '★' : '⚡'}</div>
                        <div className="skill-card-titles">
                          <h4>{s.title}</h4>
                          {s.tagline && <span className="skill-tagline">{s.tagline}</span>}
                        </div>
                      </div>

                      {s.source && <span className="skill-source">{s.source}</span>}

                      <p className="skill-intro">{s.intro}</p>

                      {s.steps && (
                        <div className="skill-flow">
                          {s.steps.map((step, i) => (
                            <span className="skill-flow-step" key={step}>
                              <em>{i + 1}</em>{step}
                            </span>
                          ))}
                        </div>
                      )}

                      {s.highlights && (
                        <div className="skill-highlights">
                          {s.highlights.map((h) => <span key={h}>{h}</span>)}
                        </div>
                      )}

                      {s.package && (
                        <code className="skill-package">{s.package}</code>
                      )}

                      <code className="skill-card-name">{s.name}</code>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
