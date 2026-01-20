import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Header from './Header'
import Footer from './Footer'
import AdminSidebar from './AdminSidebar'

const Layout = () => {
  const location = useLocation()
  const { isAuthenticated, user } = useAuth()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const isLoginPage = location.pathname === '/login'
  const isAdminLoginPage = location.pathname === '/admin/login'

  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      
      <div className="flex">
        {isAdminRoute && <AdminSidebar />}
        
        <main className={`${isAdminRoute ? 'ml-64' : ''} flex-1`}>
          <Outlet />
        </main>
      </div>
      
      {!isAdminRoute && <Footer />}
    </div>
  )
}

export default Layout






