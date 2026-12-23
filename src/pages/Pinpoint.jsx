export default function Pinpoint({ notify }) {
  const steps = [
    { t: '点选页面元素', d: '在运行中的页面上，直接点选想修改的 UI 元素' },
    { t: 'AI 定位源码', d: '自动找到对应的源代码文件与行号，无需手动查找' },
    { t: '自然语言描述需求', d: '直接用自然语言说明要改的样式与结构，无需切换到编辑器' },
    { t: '浏览器即时预览', d: '修改立即生效，浏览器实时看到改动结果' },
  ]

  return (
    <main className="fade-in">
      <div className="page-head container">
        <h1>RunCode <span className="grad-text">Pinpoint</span></h1>
        <p>浏览器前端编码 Agent，点选元素、自然语言改码，所见即所得</p>
      </div>

      {/* Hero */}
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="container plugin-hero">
          <div>
            <span className="plugin-tag">浏览器前端编码 Agent</span>
            <h2 className="plugin-title">
              点选页面元素，
              <br />
              <span className="grad-text">自然语言直接改码</span>
            </h2>
            <p className="plugin-desc">
              RunCode Pinpoint 是浏览器里的前端编码 Agent：直接点击运行页面上的 UI 元素，用自然语言说出修改需求，
              AI 自动定位源码文件与行号并完成修改。无需在浏览器和编辑器之间来回切换，改完即时预览，所见即所得。
            </p>
            <div className="plugin-actions">
              <button className="btn btn-primary" onClick={() => notify('Pinpoint 插件下载即将开始（演示环境）')}>
                ⬇ 下载 Pinpoint 插件
              </button>
              <button className="btn btn-ghost" onClick={() => notify('使用说明（演示环境）')}>
                查看使用说明
              </button>
            </div>
          </div>
          <div className="plugin-shot">
            <img src="/plugin-preview.jpg" alt="Pinpoint 点选元素改码效果展示" />
          </div>
        </div>
      </section>

      {/* 工作方式四步 */}
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">How it works</div>
            <h2 className="section-title">从点选到预览，<span className="grad-text">四步完成</span></h2>
            <p className="section-desc">所见即所得的页面级修改流程</p>
          </div>
          <div className="plugin-steps">
            {steps.map((s, i) => (
              <div className="plugin-step-card" key={s.t}>
                <span className="ps-no">{i + 1}</span>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </div>
            ))}
          </div>

          <div className="install-bar" style={{ marginTop: 30 }}>
            <span>
              <i className="ib-dot" />
              上手 3 步：安装浏览器插件 → 打开任意运行中的页面 → 点选元素，开始对话式改码
            </span>
            <button className="link-btn" onClick={() => notify('详细使用说明（演示环境）')}>
              查看详细使用说明 →
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
