import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const { login, isAuthenticated, error, clearError, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/admin'

  useEffect(() => {
    // Only redirect if authenticated AND user has admin/agent role
    if (isAuthenticated) {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      if (user.role === 'ADMIN' || user.role === 'AGENT') {
        navigate('/admin', { replace: true })
      }
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    if (error) {
      toast.error(error)
      clearError()
    }
  }, [error, clearError])

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.email || !formData.password) {
      toast.error('Please enter both email and password')
      return
    }
    
    setIsLoading(true)

    try {
      console.log('Attempting login with:', formData.email)
      const result = await login(formData.email, formData.password)
      console.log('Login result:', result)
      
      if (result.success) {
        // Get user from result or from localStorage
        const user = result.user || JSON.parse(localStorage.getItem('user') || '{}')
        console.log('User data:', user)
        
        // Check if user has admin/agent role
        if (user.role === 'ADMIN' || user.role === 'AGENT') {
          toast.success('Login successful!')
          // Small delay to ensure state is updated
          setTimeout(() => {
            navigate('/admin', { replace: true })
          }, 200)
        } else {
          toast.error('Access denied. Admin or Agent role required.')
          console.error('User role not authorized:', user.role)
          // Logout the user since they don't have the right role
          logout()
          setTimeout(() => {
            navigate('/', { replace: true })
          }, 200)
        }
      } else {
        const errorMsg = result.error || 'Login failed. Please check your email and password.'
        toast.error(errorMsg)
        console.error('Login failed:', result)
        // Clear form on error
        setFormData({ email: '', password: '' })
      }
    } catch (error) {
      console.error('Login error:', error)
      let errorMessage = 'An error occurred during login. Please try again.'
      
      if (error.response) {
        // Server responded with error
        errorMessage = error.response.data?.message || error.response.statusText || errorMessage
      } else if (error.request) {
        // Request made but no response - network error
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8070/api'
        errorMessage = `Cannot connect to server at ${apiUrl}. Please check if the backend server is running.`
      } else if (error.message) {
        // Error in request setup or network error
        if (error.message.includes('timeout')) {
          errorMessage = 'Request timeout. Please check your connection and try again.'
        } else if (error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
          const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8070/api'
          errorMessage = `Network error: Cannot connect to ${apiUrl}. Please make sure the backend server is running.`
        } else {
          errorMessage = error.message
        }
      }
      
      toast.error(errorMessage, {
        duration: 5000,
      })
      // Don't clear form on network error - user might want to retry
      if (error.response) {
        // Only clear form on authentication errors
        setFormData({ email: formData.email, password: '' })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-accent-500 rounded-2xl flex items-center justify-center">
              <span className="text-white font-bold text-2xl">J</span>
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            Admin Login
          </h2>
          <p className="mt-2 text-slate-400">
            Sign in to access the admin dashboard
          </p>
        </div>

        {/* Login Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input w-full"
                placeholder="admin@jayakody.lk"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="input w-full pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </div>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 bg-slate-800 rounded-lg border border-slate-700">
            <h3 className="text-sm font-medium text-white mb-2">Demo Credentials</h3>
            <div className="space-y-1 text-sm text-slate-400">
              <div><strong>Admin:</strong> admin@jayakody.lk / Admin@123</div>
              <div><strong>Agent:</strong> agent@jayakody.lk / Agent@123</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminLogin







