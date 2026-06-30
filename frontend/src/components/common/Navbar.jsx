import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../redux/slices/authSlice'
import { Bell, Menu, X, Sun, Moon, Briefcase, MessageSquare, ChevronDown } from 'lucide-react'
import api from '../../utils/api'
import { setNotifications } from '../../redux/slices/notifSlice'

export default function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useSelector(state => state.auth)
  const { unreadCount } = useSelector(state => state.notifications)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark')
  const [dropOpen, setDropOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(r => dispatch(setNotifications(r.data)))
    }
  }, [user])

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  const dashboardLink = user ? {
    seeker: '/seeker/dashboard', recruiter: '/recruiter/dashboard',
    company: '/company/dashboard', admin: '/admin/dashboard'
  }[user.role] : '/'

  const navLinks = !user ? [
    { to: '/jobs', label: 'Find Jobs' },
    { to: '/login', label: 'Login' },
    { to: '/register', label: 'Register' }
  ] : user.role === 'seeker' ? [
    { to: '/jobs', label: 'Find Jobs' },
    { to: '/seeker/applications', label: 'My Applications' },
    { to: '/seeker/saved-jobs', label: 'Saved Jobs' },
    { to: '/seeker/mock-interview', label: 'Mock Interview' }
  ] : user.role === 'recruiter' ? [
    { to: '/recruiter/post-job', label: 'Post Job' },
    { to: '/recruiter/analytics', label: 'Analytics' }
  ] : []

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Briefcase size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold text-primary-600">HireX</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`text-sm font-medium transition-colors ${location.pathname === link.to
                  ? 'text-primary-600' : 'text-gray-600 dark:text-gray-400 hover:text-primary-600'}`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Dark mode */}
            <button onClick={() => setDark(!dark)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user && (
              <>
                {/* Chat */}
                <Link to="/chat"
                  className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <MessageSquare size={18} />
                </Link>

                {/* Notifications */}
                <Link to="/notifications" className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User dropdown */}
                <div className="relative">
                  <button onClick={() => setDropOpen(!dropOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff`}
                      className="w-7 h-7 rounded-full object-cover" alt={user.name} />
                    <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={14} className="text-gray-500" />
                  </button>
                  {dropOpen && (
                    <div className="absolute right-0 mt-2 w-48 card shadow-lg py-1 z-50">
                      <Link to={dashboardLink} onClick={() => setDropOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">Dashboard</Link>
                      {user.role === 'seeker' && (
                        <Link to="/seeker/profile" onClick={() => setDropOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">My Profile</Link>
                      )}
                      {user.role === 'seeker' && (
                        <Link to="/seeker/resume-builder" onClick={() => setDropOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">Resume Builder</Link>
                      )}
                      <hr className="my-1 border-gray-200 dark:border-gray-700" />
                      <button onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-800">Logout</button>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-gray-500">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 space-y-1">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600">
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
