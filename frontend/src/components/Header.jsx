import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Menu, X, User, LogOut, ChevronDown } from 'lucide-react'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isPropertiesDropdownOpen, setIsPropertiesDropdownOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const dropdownRef = useRef(null)

  const isAdminRoute = location.pathname.startsWith('/admin')

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsPropertiesDropdownOpen(false)
      }
    }

    if (isPropertiesDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isPropertiesDropdownOpen])

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsProfileOpen(false)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen)
  }

  return (
    <header className="bg-primary-500/95 backdrop-blur-sm border-b border-primary-600 sticky top-0 z-50 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24 gap-4 lg:gap-6">
          {/* Left side - Logo, Brand Name, and Navigation */}
          <div className="flex items-center gap-4 lg:gap-6 flex-1 min-w-0">
            {/* Logo and Brand Name */}
            <Link to="/" className="flex items-center space-x-3 flex-shrink-0">
              <div className="flex items-center justify-center">
                <img 
                  src="/logo.png" 
                  alt="Jayakody Property Logo" 
                  className="h-20 w-auto"
                  onError={(e) => {
                    // Fallback if logo doesn't exist
                    e.target.style.display = 'none'
                    e.target.nextSibling.style.display = 'flex'
                  }}
                />
                <div className="w-20 h-20 bg-primary-500 rounded-lg flex items-center justify-center hidden">
                  <span className="text-white font-bold text-3xl">J</span>
                </div>
              </div>
              {isAdminRoute ? (
                <span className="text-3xl font-bold text-white">Admin Panel</span>
              ) : (
                <div className="flex flex-col items-start">
                  <span className="text-3xl font-bold text-white tracking-tight leading-tight">JAYAKODY</span>
                  <span className="text-base font-light text-accent-500 uppercase tracking-widest leading-tight" style={{ fontFamily: 'serif' }}>
                    PROPERTY
                  </span>
                </div>
              )}
            </Link>

            {/* Desktop Navigation - All links on left side */}
            {!isAdminRoute && (
              <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6 flex-shrink-0 ml-6 lg:ml-8 xl:ml-10">
                <Link 
                  to="/" 
                  className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 text-base xl:text-lg font-medium whitespace-nowrap"
                >
                  Home
                </Link>
                
                {/* Properties Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsPropertiesDropdownOpen(!isPropertiesDropdownOpen)}
                    className="flex items-center space-x-1 text-white/90 hover:text-accent-500 transition-colors px-2 py-2 text-base xl:text-lg font-medium whitespace-nowrap"
                  >
                    <span>Properties</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isPropertiesDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {isPropertiesDropdownOpen && (
                    <div className="absolute top-full left-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-2 z-50">
                      <Link
                        to="/listings"
                        onClick={() => setIsPropertiesDropdownOpen(false)}
                        className="block px-4 py-2 text-slate-300 hover:bg-slate-700 hover:text-accent-500 transition-colors"
                      >
                        All
                      </Link>
                      <Link
                        to="/listings?type=Land"
                        onClick={() => setIsPropertiesDropdownOpen(false)}
                        className="block px-4 py-2 text-slate-300 hover:bg-slate-700 hover:text-accent-500 transition-colors"
                      >
                        Lands
                      </Link>
                      <Link
                        to="/listings?type=House"
                        onClick={() => setIsPropertiesDropdownOpen(false)}
                        className="block px-4 py-2 text-slate-300 hover:bg-slate-700 hover:text-accent-500 transition-colors"
                      >
                        Houses
                      </Link>
                      <Link
                        to="/listings?type=Commercial"
                        onClick={() => setIsPropertiesDropdownOpen(false)}
                        className="block px-4 py-2 text-slate-300 hover:bg-slate-700 hover:text-accent-500 transition-colors"
                      >
                        Commercials
                      </Link>
                      <Link
                        to="/listings?type=Apartment"
                        onClick={() => setIsPropertiesDropdownOpen(false)}
                        className="block px-4 py-2 text-slate-300 hover:bg-slate-700 hover:text-accent-500 transition-colors"
                      >
                        Apartments
                      </Link>
                    </div>
                  )}
                </div>

                <a 
                  href="/#services" 
                  onClick={(e) => {
                    if (location.pathname === '/') {
                      e.preventDefault()
                      const servicesSection = document.getElementById('services')
                      if (servicesSection) {
                        servicesSection.scrollIntoView({ behavior: 'smooth' })
                      }
                    }
                  }}
                  className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 text-base xl:text-lg font-medium whitespace-nowrap cursor-pointer"
                >
                  Services
                </a>
                <Link 
                  to="/about" 
                  className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 text-base xl:text-lg font-medium whitespace-nowrap"
                >
                  About Us
                </Link>
                <Link 
                  to="/contact" 
                  className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 text-base xl:text-lg font-medium whitespace-nowrap"
                >
                  Contact Us
                </Link>
                <Link 
                  to="/news" 
                  className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 text-base xl:text-lg font-medium whitespace-nowrap"
                >
                  News
                </Link>
              </nav>
            )}
          </div>

          {/* Right side - Login/Register */}
          <div className="flex items-center space-x-3 lg:space-x-4 flex-shrink-0">
            {!isAdminRoute && (
              <>
                {isAuthenticated ? (
                  <div className="relative">
                    <button
                      onClick={toggleProfile}
                      className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors"
                    >
                      <div className="w-10 h-10 bg-accent-500 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-primary-900" />
                      </div>
                      <span className="hidden md:block text-white text-base">{user?.name}</span>
                    </button>

                    {isProfileOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-2 z-50">
                        <div className="px-4 py-2 border-b border-slate-700">
                          <p className="text-sm text-slate-300">{user?.name}</p>
                          <p className="text-xs text-slate-400">{user?.email}</p>
                          <p className="text-xs text-accent-500 mt-1">{user?.role}</p>
                        </div>
                        <Link
                          to="/settings"
                          onClick={() => setIsProfileOpen(false)}
                          className="w-full px-4 py-2 text-left text-slate-300 hover:bg-slate-700 flex items-center space-x-2"
                        >
                          <User className="w-4 h-4" />
                          <span>My Profile</span>
                        </Link>
                        {(user?.role === 'ADMIN' || user?.role === 'AGENT') && (
                          <Link
                            to="/admin"
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full px-4 py-2 text-left text-slate-300 hover:bg-slate-700 flex items-center space-x-2"
                          >
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full px-4 py-2 text-left text-slate-300 hover:bg-slate-700 flex items-center space-x-2"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
                    <Link
                      to="/login"
                      className="text-white/90 hover:text-accent-500 transition-colors px-3 py-2 text-base font-medium whitespace-nowrap"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="bg-accent-500 text-primary-900 px-4 py-2 rounded-lg hover:bg-accent-600 transition-colors font-medium text-base whitespace-nowrap"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </>
            )}

            {/* Mobile menu button */}
            <button
              onClick={toggleMenu}
              className="md:hidden text-white hover:text-accent-500 p-1.5"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && !isAdminRoute && (
          <div className="md:hidden py-4 border-t border-primary-600">
            <nav className="flex flex-col space-y-3">
              <Link 
                to="/" 
                className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              
              {/* Properties Dropdown for Mobile */}
              <div>
                <button
                  onClick={() => setIsPropertiesDropdownOpen(!isPropertiesDropdownOpen)}
                  className="flex items-center justify-between w-full text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                >
                  <span>Properties</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isPropertiesDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isPropertiesDropdownOpen && (
                  <div className="pl-4 mt-2 space-y-2 border-l-2 border-primary-600">
                    <Link 
                      to="/listings" 
                      className="block text-white/80 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsPropertiesDropdownOpen(false)
                      }}
                    >
                      All
                    </Link>
                    <Link 
                      to="/listings?type=Land" 
                      className="block text-white/80 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsPropertiesDropdownOpen(false)
                      }}
                    >
                      Lands
                    </Link>
                    <Link 
                      to="/listings?type=House" 
                      className="block text-white/80 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsPropertiesDropdownOpen(false)
                      }}
                    >
                      Houses
                    </Link>
                    <Link 
                      to="/listings?type=Commercial" 
                      className="block text-white/80 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsPropertiesDropdownOpen(false)
                      }}
                    >
                      Commercials
                    </Link>
                    <Link 
                      to="/listings?type=Apartment" 
                      className="block text-white/80 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsPropertiesDropdownOpen(false)
                      }}
                    >
                      Apartments
                    </Link>
                  </div>
                )}
              </div>

              <a 
                href="/#services" 
                onClick={(e) => {
                  setIsMenuOpen(false)
                  if (location.pathname === '/') {
                    e.preventDefault()
                    const servicesSection = document.getElementById('services')
                    if (servicesSection) {
                      servicesSection.scrollIntoView({ behavior: 'smooth' })
                    }
                  }
                }}
                className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium cursor-pointer"
              >
                Services
              </a>
              <Link 
                to="/about" 
                className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                About Us
              </Link>
              <Link 
                to="/contact" 
                className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact Us
              </Link>
              <Link 
                to="/news" 
                className="text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                News
              </Link>
              {!isAuthenticated && (
                <div className="pt-2 border-t border-primary-600 space-y-3">
                  <Link 
                    to="/login" 
                    className="block text-white/90 hover:text-accent-500 transition-colors px-2 py-2 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="block bg-accent-500 text-primary-900 px-4 py-2 rounded-lg hover:bg-accent-600 transition-colors font-medium text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header