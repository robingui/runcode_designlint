import { useState, useCallback } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Overview from './pages/Overview.jsx'
import DesignLint from './pages/DesignLint.jsx'
import Pinpoint from './pages/Pinpoint.jsx'
import Skills from './pages/Skills.jsx'
import ProjectReview from './pages/ProjectReview.jsx'
import Plugin from './pages/Plugin.jsx'
import Admin from './pages/Admin.jsx'
import AdminUsers from './pages/AdminUsers.jsx'

export default function App() {
  const [page, setPage] = useState('home')
  const [toast, setToast] = useState(null)
  const [user, setUser] = useState(null)

  const notify = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }, [])

  const navigate = useCallback((p) => {
    setPage(p)
    window.scrollTo({ top: 0 })
  }, [])

  /* 登录：自动获取当前用户信息，无需输入 */
  const handleLogin = () => {
    notify('正在获取登录信息…')
    setTimeout(() => {
      setUser({ name: '吴品杰', email: 'wupinjie@company.com' })
      notify('登录成功（已自动获取用户信息）')
    }, 600)
  }

  const handleLogout = () => {
    setUser(null)
    notify('已退出登录')
  }

  return (
    <>
      <Navbar page={page} onNavigate={navigate} onLogin={handleLogin} user={user} onLogout={handleLogout} />
      {page === 'home' && <Overview onNavigate={navigate} />}
      {page === 'designlint' && <DesignLint onNavigate={navigate} />}
      {page === 'pinpoint' && <Pinpoint notify={notify} />}
      {page === 'skills' && <Skills notify={notify} />}
      {page === 'project' && <ProjectReview notify={notify} />}
      {page === 'plugin' && <Plugin notify={notify} />}
      {page === 'admin' && <Admin notify={notify} onOpenUsers={() => navigate('admin-users')} />}
      {page === 'admin-users' && <AdminUsers onBack={() => navigate('admin')} notify={notify} />}
      <Footer onNavigate={navigate} />

      {toast && <div className="toast">{toast}</div>}
    </>
  )
}
