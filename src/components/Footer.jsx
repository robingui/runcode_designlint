import Logo from './Logo.jsx'

export default function Footer({ onNavigate }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="brand" style={{ fontSize: 14 }} onClick={() => onNavigate('home')}>
          <Logo size={26} />
          <span>RunCode</span>
        </div>
        <div className="footer-links">
          <a onClick={() => onNavigate('designlint')}>DesignLint</a>
          <a onClick={() => onNavigate('pinpoint')}>Pinpoint</a>
          <a onClick={() => onNavigate('skills')}>Skills</a>
          <a onClick={() => onNavigate('project')}>项目审查</a>
        </div>
        <div className="footer-copy">© 2026 RunCode Team · 让前端开发更专业的完成</div>
      </div>
    </footer>
  )
}
