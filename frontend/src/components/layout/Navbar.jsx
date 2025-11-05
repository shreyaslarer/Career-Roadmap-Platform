import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, User, LogOut, Settings, ChevronDown } from 'lucide-react'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { SITE_NAME } from '../../brand'
import { NavbarLogo } from '../ui/Logo'

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const progressRef = useRef(null)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  useEffect(() => {
    const el = progressRef.current
    if (!el) return
    let ticking = false

    const update = () => {
      const doc = document.documentElement
      const scrolled = window.scrollY
      const height = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, scrolled / height))
      el.style.width = `${progress * 100}%`
      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update)
        ticking = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/">
            <NavbarLogo />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {user ? (
              <>
                <Link to="/dashboard" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
                  Dashboard
                </Link>
                <Link to="/skills" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
                  Skills
                </Link>
                <Link to="/careers" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
                  Careers
                </Link>
                <Link to="/jobs" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
                  Jobs
                </Link>
                <Link to="/roadmap" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
                  Roadmap
                </Link>
                
                {/* User Menu */}
                <div className="relative group ml-4">
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span>{user.name}</span>
                  </Button>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-xl">
                      <Settings className="w-4 h-4 mr-2" />
                      Profile Settings
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-b-xl"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login">
                  <Button 
                    variant="primary" 
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                  >
                    Login/Register
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />
            <div
              className="relative z-50 md:hidden border-t border-gray-200 py-4 bg-white rounded-b-xl shadow-lg"
            >
              {user ? (
                <div className="space-y-2">
                  <Link to="/dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Dashboard
                  </Link>
                  <Link to="/skills" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Skills
                  </Link>
                  <Link to="/careers" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Careers
                  </Link>
                  <Link to="/jobs" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Jobs
                  </Link>
                  <Link to="/roadmap" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Roadmap
                  </Link>
                  <hr className="my-2" />
                  <Link to="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Profile Settings
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="space-y-2 px-4">
                  <Link to="/login" className="block py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                    Login
                  </Link>
                  <Link to="/register" className="block">
                    <Button variant="primary" className="w-full">Get Started</Button>
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {/* Scroll progress bar */}
      <div className="h-0.5 w-full bg-transparent">
        <div
          ref={progressRef}
          className="h-0.5 bg-primary-600"
          style={{ width: '0%' }}
        />
      </div>
    </nav>
  )
}