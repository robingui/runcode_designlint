import { useEffect, useRef, useState } from 'react'
import Logo from './Logo.jsx'

export default function Navbar({ page, onNavigate, onLogin, user, onLogout }) {
  const links = [
    { key: 'home', label: '总览' },
    { key: 'designlint', label: 'DesignLint' },
    { key: 'pinpoint', label: 'Pinpoint' },
    { key: 'skills', label: 'Skills' },
    { key: 'project', label: '项目审查' },
    { key: 'admin', label: '运营后台' },
  ]

  const renderRight = () => {
    if (!user) {
      return (
        <button className="btn btn-primary btn-sm btn-login" onClick={onLogin}>
          登录
        </button>
      )
    }
    return <UserMenu user={user} onLogout={onLogout} />
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => onNavigate('home')}>
          <Logo />
          <span className="brand-name">RunCode</span>
        </div>
        <div className="nav-right">
          <nav className="nav-links">
            {links.map((l) => (
              <button
                key={l.key}
                className={`nav-link ${page === l.key ? 'active' : ''}`}
                onClick={() => onNavigate(l.key)}
              >
                {l.label}
              </button>
            ))}
          </nav>
          {renderRight()}
        </div>
      </div>
    </header>
  )
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  /* 点击组件外部时收起下拉 */
  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  return (
    <div className="user-menu-wrap" ref={wrapRef}>
      <button className="user-chip" onClick={() => setOpen((o) => !o)}>
        <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
        <span className="user-name">{user.name}</span>
        <span className="user-caret">▾</span>
      </button>
      {open && (
        <div className="user-dropdown fade-in">
          <div className="ud-head">
            <span className="user-avatar" style={{ width: 34, height: 34, fontSize: 15 }}>
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="ud-meta">
              <b>{user.name}</b>
              {user.email && user.email !== user.name && <span>{user.email}</span>}
            </div>
          </div>
          <button
            className="ud-logout"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
          >
            ↩ 退出登录
          </button>
        </div>
      )}
    </div>
  )
}
