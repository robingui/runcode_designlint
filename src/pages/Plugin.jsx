export default function Plugin({ notify }) {
  const steps = [
    { t: '打开页面即检测', d: '不用发起任务、不用排队，进页面自动扫描' },
    { t: '单页面全量扫描', d: '颜色 / 字体 / 间距 / 圆角 / 组件规范项一起查' },
    { t: '精准高亮与分级', d: '问题元素框选定位，按严重 / 一般 / 提示分级' },
    { t: '批量修复提交 PR', d: '勾选问题一键修复，自动生成成功并提交 PR' },
  ]

  return (
    <main className="fade-in">
      <div className="page-head container">
        <h1>插件端 · <span className="grad-text">单页实时检测</span></h1>
        <p>在开发中的页面上即扫即现，发现规范问题并一键自动修复</p>
      </div>

      {/* Hero：左文案 + 右展示图 */}
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="container plugin-hero">
          <div>
            <span className="plugin-tag">Chrome / Edge 浏览器插件</span>
            <h2 className="plugin-title">
              打开页面，<span className="grad-text">即检测</span>
              <br />
              设计规范问题
            </h2>
            <p className="plugin-desc">
              安装浏览器插件，即可在页面上实时检测设计规范问题，即扫即现，精准高亮定位每个问题，
              并支持问题批量自动修复。适用于日常开发、代码审查等多种场景。
            </p>
            <div className="plugin-actions">
              <button className="btn btn-primary" onClick={() => notify('浏览器插件下载即将开始（演示环境）')}>
                ⬇ 下载浏览器插件
              </button>
              <button className="btn btn-ghost" onClick={() => notify('安装说明（演示环境）')}>
                查看安装说明
              </button>
            </div>
          </div>
          <div className="plugin-shot">
            <img src="/plugin-preview.jpg" alt="插件检测面板效果展示" />
          </div>
        </div>
      </section>

      {/* 四步能力卡片 */}
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="plugin-steps">
            {steps.map((s, i) => (
              <div className="plugin-step-card" key={s.t}>
                <span className="ps-no">{i + 1}</span>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </div>
            ))}
          </div>

          <div className="install-bar">
            <span>
              <i className="ib-dot" />
              安装 3 步：下载插件包 → 打开浏览器扩展页拖入安装 → 打开任意页面，右下角出现检测面板
            </span>
            <button className="link-btn" onClick={() => notify('详细安装说明（演示环境）')}>
              查看详细安装说明 →
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
