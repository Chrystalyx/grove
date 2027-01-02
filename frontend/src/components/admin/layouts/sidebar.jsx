import React, { useState } from 'react'
import logoGrove from '@/assets/Logo_Grove.png'
import {
  LayoutDashboard,
  Users,
  Calendar,
  FolderKanban,
  BarChart3,
  Wallet,
  Receipt,
  Settings,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  X,
  Globe,
  LayoutTemplate,
  Briefcase,
  Building2,
  ShieldCheck,
  Scale,
  Newspaper,
  Tag,
  MessageSquareQuote,
  Target,
} from 'lucide-react'

const menuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    id: 'users',
    label: 'Users',
    icon: Users,
  },
  {
    id: 'crm',
    label: 'CRM & Leads',
    icon: Target,
  },
  {
    id: 'workspace',
    label: 'Workspace',
    icon: FolderKanban,
  },
  {
    id: 'virtual-office',
    label: 'Virtual Office',
    icon: Building2,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: Wallet,
  },
  {
    id: 'invoices',
    label: 'Invoice',
    icon: Receipt,
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: Briefcase,
  },
  {
    id: 'blog',
    label: 'Blog',
    icon: Newspaper,
  },
  {
    id: 'catalogue',
    label: 'Catalogue Pricelist',
    icon: Tag,
  },
]

const websiteSubItems = [
  { id: 'content-hero', label: 'Hero Banner', icon: LayoutTemplate },
  { id: 'content-client-brand', label: 'Client & Brand', icon: Building2 },
  { id: 'content-testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'content-faq', label: 'FAQ', icon: HelpCircle },
  { id: 'content-legal', label: 'Legal & PDP Compliance', icon: ShieldCheck },
]

export default function Sidebar({
  activeMenu = 'dashboard',
  onSelectMenu = () => {},
  isOpen = false,
  onClose = () => {},
  isCollapsed = false,
}) {
  const [isWebsiteContentOpen, setIsWebsiteContentOpen] = useState(true)

  const isWebsiteContentActive = activeMenu.startsWith('content-')

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-white dark:bg-zinc-900 border-r border-zinc-200/80 dark:border-zinc-800/80 transition-all duration-300 ease-in-out lg:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'w-72 lg:w-64'}`}
      >
        {/* Brand / Logo Header */}
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center px-0' : 'justify-between px-4'
          } h-16 border-b border-zinc-200/80 dark:border-zinc-800/80`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-white border border-zinc-200/80 dark:border-zinc-700/60 p-1.5 shrink-0 shadow-xs">
              <img
                src={logoGrove}
                alt="Grove Logo"
                className="w-full h-full object-contain"
              />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-base tracking-tight text-zinc-900 dark:text-white truncate">
                  Grove Admin
                </span>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 lg:hidden transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menus */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Main Navigation Section */}
          <div>
            {!isCollapsed && (
              <p className="px-3 mb-2 text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                Main Menu
              </p>
            )}
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon
                const isActive =
                  activeMenu === item.id ||
                  (item.id === 'workspace' && activeMenu.startsWith('workspace'))

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectMenu(item.id)
                      if (window.innerWidth < 1024) onClose()
                    }}
                    title={isCollapsed ? item.label : undefined}
                    className={`group relative flex items-center w-full gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                      isActive
                        ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                    } ${isCollapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        isActive
                          ? 'text-emerald-400 dark:text-emerald-600'
                          : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'
                      }`}
                    />

                    {!isCollapsed && (
                      <>
                        <span className="truncate flex-1 text-left">{item.label}</span>
                        {isActive && (
                          <ChevronRight className="w-4 h-4 ml-auto opacity-70" />
                        )}
                      </>
                    )}
                  </button>
                )
              })}

              {/* Website Content Accordion Group */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (isCollapsed) {
                      onSelectMenu('content-hero')
                    } else {
                      setIsWebsiteContentOpen(!isWebsiteContentOpen)
                    }
                  }}
                  title={isCollapsed ? 'Website Content' : undefined}
                  className={`group relative flex items-center w-full gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isWebsiteContentActive && !isWebsiteContentOpen
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <Globe
                    className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isWebsiteContentActive
                        ? 'text-emerald-400 dark:text-emerald-600'
                        : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'
                    }`}
                  />
                  {!isCollapsed && (
                    <>
                      <span className="truncate flex-1 text-left">Website Content</span>
                      <span className="p-0.5 text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-transform">
                        {isWebsiteContentOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>
                    </>
                  )}
                </button>

                {/* Submenu Items */}
                {!isCollapsed && isWebsiteContentOpen && (
                  <div className="mt-1 ml-4 pl-3 border-l border-zinc-200 dark:border-zinc-800 space-y-1">
                    {websiteSubItems.map((sub) => {
                      const SubIcon = sub.icon
                      const isSubActive = activeMenu === sub.id
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectMenu(sub.id)
                            if (window.innerWidth < 1024) onClose()
                          }}
                          className={`group flex items-center w-full gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 ${
                            isSubActive
                              ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
                          }`}
                        >
                          <SubIcon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isSubActive
                                ? 'text-emerald-400 dark:text-emerald-600'
                                : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
                            }`}
                          />
                          <span className="truncate flex-1 text-left">{sub.label}</span>
                          {isSubActive && (
                            <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Preferences / System Section */}
          <div>
            {!isCollapsed && (
              <p className="px-3 mb-2 text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                System
              </p>
            )}
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectMenu('privacy')
                  if (window.innerWidth < 1024) onClose()
                }}
                className={`group flex items-center w-full gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  activeMenu === 'privacy'
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
                title={isCollapsed ? 'Privacy Policy (UU PDP)' : undefined}
              >
                <ShieldCheck
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    activeMenu === 'privacy'
                      ? 'text-emerald-400 dark:text-emerald-600'
                      : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'
                  }`}
                />
                {!isCollapsed && (
                  <>
                    <span className="truncate flex-1 text-left">Privacy Policy</span>
                    {activeMenu === 'privacy' && (
                      <ChevronRight className="w-4 h-4 ml-auto opacity-70" />
                    )}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectMenu('terms')
                  if (window.innerWidth < 1024) onClose()
                }}
                className={`group flex items-center w-full gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  activeMenu === 'terms'
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
                title={isCollapsed ? 'Terms of Service' : undefined}
              >
                <Scale
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    activeMenu === 'terms'
                      ? 'text-emerald-400 dark:text-emerald-600'
                      : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'
                  }`}
                />
                {!isCollapsed && (
                  <>
                    <span className="truncate flex-1 text-left">Terms of Service</span>
                    {activeMenu === 'terms' && (
                      <ChevronRight className="w-4 h-4 ml-auto opacity-70" />
                    )}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectMenu('settings')
                  if (window.innerWidth < 1024) onClose()
                }}
                className={`group flex items-center w-full gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  activeMenu === 'settings'
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
                title={isCollapsed ? 'Settings' : undefined}
              >
                <Settings
                  className={`w-5 h-5 shrink-0 transition-transform group-hover:rotate-45 ${
                    activeMenu === 'settings'
                      ? 'text-emerald-400 dark:text-emerald-600'
                      : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'
                  }`}
                />
                {!isCollapsed && (
                  <>
                    <span className="truncate flex-1 text-left">Settings</span>
                    {activeMenu === 'settings' && (
                      <ChevronRight className="w-4 h-4 ml-auto opacity-70" />
                    )}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectMenu('support')
                  if (window.innerWidth < 1024) onClose()
                }}
                className={`group flex items-center w-full gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  activeMenu === 'support'
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
                title={isCollapsed ? 'Support & Help' : undefined}
              >
                <HelpCircle
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    activeMenu === 'support'
                      ? 'text-emerald-400 dark:text-emerald-600'
                      : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'
                  }`}
                />
                {!isCollapsed && (
                  <>
                    <span className="truncate flex-1 text-left">Support & Help</span>
                    {activeMenu === 'support' && (
                      <ChevronRight className="w-4 h-4 ml-auto opacity-70" />
                    )}
                  </>
                )}
              </button>
            </nav>
          </div>
        </div>
      </aside>
    </>
  )
}

