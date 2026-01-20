import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { PropertyProvider } from './contexts/PropertyContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Listings from './pages/Listings'
import PropertyDetails from './pages/PropertyDetails'
import Contact from './pages/Contact'
import About from './pages/About'
import News from './pages/News'
import UserLogin from './pages/UserLogin'
import AdminLogin from './pages/AdminLogin'
import Register from './pages/Register'
import SendInquiry from './pages/SendInquiry'
import BookAppointment from './pages/BookAppointment'
import Dashboard from './pages/Dashboard'
import PropertiesManage from './pages/PropertiesManage'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <PropertyProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="listings" element={<Listings />} />
            <Route path="property/:id" element={<PropertyDetails />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="news" element={<News />} />
          </Route>
          
          {/* Auth Routes */}
          <Route path="/login" element={<UserLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          
          {/* User Protected Routes - Inquiry & Appointment */}
          <Route path="/inquiry/:id" element={<SendInquiry />} />
          <Route path="/book-appointment/:id" element={<BookAppointment />} />
          
          {/* User Settings Route - Accessible to all authenticated users */}
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requireRole={['ADMIN', 'AGENT']}>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="properties" element={<PropertiesManage />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </PropertyProvider>
    </AuthProvider>
  )
}

export default App




