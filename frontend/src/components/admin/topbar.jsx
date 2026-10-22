import React, { useState, useEffect, useRef } from 'react'
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Command,
  User,
  Settings,
  LogOut,
  CheckCircle,
  ShieldCheck,
  Scale,
} from 'lucide-react'
import { useAuth } from '@/context/authContext'

export default function Topbar({
  activeMenu = 'dashboard',
  onToggleSidebar = () => {},
  isCollapsed = false,
  onToggleCollapse = () => {},
  onSignOut = () => {},
}) {
  const { user } = useAuth()
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    )
  })
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  const notificationsRef = useRef(null)
  const profileRef = useRef(null)

  // Close dropdowns on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowNotifications(false)
        setShowProfileMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  // Sync class on documentElement when theme changes
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const toggleTheme = () => {
    const nextDark = !isDarkMode
    setIsDarkMode(nextDark)
    if (nextDark) {
      localStorage.setItem('theme', 'dark')
    } else {
      localStorage.setItem('theme', 'light')
    }
  }

  // Format active menu title
  const titles = {
    dashboard: 'Dashboard',
    calendar: 'Calendar',
    workspace: 'Workspaces',
    task: 'Tasks',
    analytics: 'Analytics',
    finance: 'Finance & Cash Flow',
    invoice: 'Invoices & Billing',
  }
  const formattedTitle =
    titles[activeMenu] ||
    activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 lg:px-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors">
      {/* Left: Sidebar Toggles & Breadcrumb */}
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 -ml-1 text-zinc-600 rounded-xl hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 lg:hidden transition-colors"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex p-2 -ml-1 text-zinc-600 rounded-xl hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page Heading */}
        <div className="flex items-center gap-2">
          <h1 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {formattedTitle}
          </h1>
        </div>
      </div>

      {/* Center: Search Bar */}
      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <div className="relative group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-emerald-500 transition-colors" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search projects, tasks, or events..."
            className="w-full pl-10 pr-12 py-2 text-sm bg-zinc-100/70 dark:bg-zinc-800/70 border border-transparent dark:border-zinc-700/50 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-emerald-500/50 dark:focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 transition-all outline-hidden"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400 bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 rounded-md shadow-2xs">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right: Actions & User Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Mobile Search Button */}
        <button
          type="button"
          className="p-2 text-zinc-600 rounded-xl hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden transition-colors"
          title="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 text-zinc-600 rounded-xl hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-5 h-5 text-zinc-600 hover:-rotate-12 transition-transform" />
          )}
        </button>

        {/* Notification Bell with Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications)
              setShowProfileMenu(false)
            }}
            className={`relative p-2 rounded-xl transition-all ${
              showNotifications
                ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-zinc-900 animate-pulse" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 p-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/90 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Notifications
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full">
                    2 new
                  </span>
                </div>
                <button
                  type="button"
                  className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Mark all as read
                </button>
              </div>
              <div className="space-y-1.5">
                <div className="p-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      New Task Assigned
                    </p>
                    <span className="text-[10px] text-zinc-400">10m ago</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">
                    "Database Optimization" was assigned to you.
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Calendar Reminder
                    </p>
                    <span className="text-[10px] text-zinc-400">25m ago</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">
                    Team Sprint Planning starts in 30 minutes.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative pl-1" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu)
              setShowNotifications(false)
            }}
            className={`flex items-center gap-2 p-1.5 rounded-xl transition-all ${
              showProfileMenu
                ? 'bg-zinc-100 dark:bg-zinc-800 ring-2 ring-zinc-300 dark:ring-zinc-700'
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-semibold flex items-center justify-center text-xs shadow-xs uppercase">
              {user?.name
                ? user.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                : user?.username?.slice(0, 2) || 'SA'}
            </div>
            <span className="hidden lg:inline text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {user?.name || user?.username || 'Super Admin'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 hidden lg:inline transition-transform duration-200 ${
                showProfileMenu ? 'rotate-180 text-zinc-900 dark:text-zinc-100' : ''
              }`}
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 p-1.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/90 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {user?.name || user?.username || 'Super Admin'}
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user?.email || 'admin@grove.dev'}
                </p>
                {user?.role && (
                  <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md">
                    {user.role}
                  </span>
                )}
              </div>

              <div className="py-1.5 space-y-0.5">
                <button
                  type="button"
                  className="flex items-center w-full gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <User className="w-4 h-4 text-zinc-400" />
                  <span>My Profile</span>
                </button>
                <button
                  type="button"
                  className="flex items-center w-full gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Settings className="w-4 h-4 text-zinc-400" />
                  <span>Account Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false)
                    window.location.hash = '#privacy'
                  }}
                  className="flex items-center w-full gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Privacy Policy (UU PDP)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false)
                    window.location.hash = '#terms'
                  }}
                  className="flex items-center w-full gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Scale className="w-4 h-4 text-blue-500" />
                  <span>Terms of Service</span>
                </button>
              </div>

              <div className="pt-1.5 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex items-center w-full gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
