import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react'
import Sidebar from './sidebar'
import Topbar from './topbar'
import {
  DashboardPage,
  UsersPage,
  WorkspacesPage,
  CalendarPage,
  AnalyticsPage,
  FinancePage,
  InvoicesPage,
  WebsiteContentPage,
  ProjectsPage,
  BlogPage,
  CataloguePage,
  CrmPage,
  SettingsPage,
  SupportPage,
} from '@/pages/admin'
import LegalViewer from '@/pages/legal/legalViewer'

const VirtualOfficePage = lazy(() => import('@/pages/admin/virtualOffice'))

const CONTENT_TITLES = {
  'projects': 'Portfolio & Case Studies',
  'blog': 'Blog & Engineering Notes',
  'catalogue': 'Catalogue Pricelist',
  'crm': 'CRM & Lead Auditor',
  'settings': 'Settings',
  'support': 'Support & Help',
  'content-hero': 'Website Content / Hero Banner',
  'content-about': 'Website Content / About Us',
  'content-excellence': 'Website Content / Excellence',
  'content-project': 'Website Content / Project',
  'content-client-brand': 'Website Content / Client & Brand',
  'content-testimonials': 'Website Content / Testimonials',
  'content-faq': 'Website Content / FAQ',
  'content-legal': 'Website Content / Legal & PDP Compliance',
  'privacy': 'Legal & Compliance / Privacy Policy (UU PDP No. 27/2022)',
  'terms': 'Legal & Compliance / Terms and Conditions of Service',
}

const MENU_ALIASES = {
  user: 'users',
  invoice: 'invoices',
  project: 'projects',
  blogs: 'blog',
  catalog: 'catalogue',
  pricelist: 'catalogue',
}

const VALID_ADMIN_MENUS = new Set([
  'dashboard',
  'users',
  'workspace',
  'virtual-office',
  'calendar',
  'analytics',
  'finance',
  'invoices',
  'projects',
  'blog',
  'catalogue',
  'crm',
  'settings',
  'support',
  'content-hero',
  'content-about',
  'content-excellence',
  'content-project',
  'content-client-brand',
  'content-testimonials',
  'content-faq',
  'content-legal',
  'privacy',
  'terms',
])

function normalizeMenuId(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
  const mapped = MENU_ALIASES[cleaned] || cleaned
  return VALID_ADMIN_MENUS.has(mapped) ? mapped : 'dashboard'
}

function resolveAdminMenuFromLocation() {
  const pathname = (window.location.pathname || '').toLowerCase()
  const pathMatch = pathname.match(/^\/admin\/([^/?#]+)/)
  if (pathMatch && pathMatch[1]) {
    return normalizeMenuId(decodeURIComponent(pathMatch[1]))
  }

  const hash = (window.location.hash || '').toLowerCase().replace(/^#\//, '#')
  const hashMatch = hash.match(/^#admin\/([^/?#]+)/)
  if (hashMatch && hashMatch[1]) {
    return normalizeMenuId(decodeURIComponent(hashMatch[1]))
  }

  return 'dashboard'
}

function syncAdminUrl(menuId, { replace = false } = {}) {
  const targetPath = `/admin/${normalizeMenuId(menuId)}`
  const search = window.location.search || ''
  if (replace && window.location.pathname.startsWith(`${targetPath}/`) && !window.location.hash) {
    return
  }
  if (window.location.pathname !== targetPath || window.location.hash) {
    const method = replace ? 'replaceState' : 'pushState'
    window.history[method]({ adminMenu: menuId }, '', `${targetPath}${search}`)
  }
}

export default function AdminLayout({ children, onSignOut = () => {} }) {
  const [activeMenu, setActiveMenu] = useState(resolveAdminMenuFromLocation)
  const [selectedWorkspace, setSelectedWorkspace] = useState(null)
  const [taskViewMode, setTaskViewMode] = useState('kanban') // 'kanban' | 'list'
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    syncAdminUrl(activeMenu, { replace: true })
  }, [activeMenu])

  useEffect(() => {
    const handleHistoryChange = () => {
      const nextMenu = resolveAdminMenuFromLocation()
      setActiveMenu(nextMenu)
      if (nextMenu === 'workspace') {
        setSelectedWorkspace(null)
      }
    }
    window.addEventListener('popstate', handleHistoryChange)
    window.addEventListener('hashchange', handleHistoryChange)
    return () => {
      window.removeEventListener('popstate', handleHistoryChange)
      window.removeEventListener('hashchange', handleHistoryChange)
    }
  }, [])

  const handleSelectMenu = useCallback((menuId) => {
    const normalized = normalizeMenuId(menuId)
    setActiveMenu(normalized)
    syncAdminUrl(normalized, { replace: false })
    if (normalized === 'workspace') {
      setSelectedWorkspace(null)
    }
  }, [])

  const currentTitle = selectedWorkspace
    ? `Workspace / ${selectedWorkspace.name}`
    : CONTENT_TITLES[activeMenu] || activeMenu

  return (
    <div className="flex h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden font-sans antialiased">
      {/* Sidebar Component */}
      <Sidebar
        activeMenu={activeMenu}
        onSelectMenu={handleSelectMenu}
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar Component */}
        <Topbar
          activeMenu={currentTitle}
          onToggleSidebar={() => setIsMobileOpen(true)}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          onSignOut={onSignOut}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children ? (
            children
          ) : (
            <AdminPageRenderer
              activeMenu={activeMenu}
              onSelectMenu={handleSelectMenu}
              selectedWorkspace={selectedWorkspace}
              setSelectedWorkspace={setSelectedWorkspace}
              taskViewMode={taskViewMode}
              setTaskViewMode={setTaskViewMode}
            />
          )}
        </main>
      </div>
    </div>
  )
}

/**
 * Renders the active page from '@/pages/admin' based on activeMenu state.
 */
function AdminPageRenderer({
  activeMenu,
  onSelectMenu,
  selectedWorkspace,
  setSelectedWorkspace,
  taskViewMode,
  setTaskViewMode,
}) {
  const handleNavigate = (menuId) => {
    onSelectMenu(menuId)
  }

  switch (activeMenu) {
    case 'dashboard':
      return <DashboardPage onNavigate={handleNavigate} />

    case 'users':
    case 'user':
      return <UsersPage />

    case 'workspace':
      return (
        <WorkspacesPage
          selectedWorkspace={selectedWorkspace}
          setSelectedWorkspace={setSelectedWorkspace}
          taskViewMode={taskViewMode}
          setTaskViewMode={setTaskViewMode}
        />
      )

    case 'virtual-office':
      return (
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">
              Loading Virtual Office...
            </div>
          }
        >
          <VirtualOfficePage />
        </Suspense>
      )

    case 'calendar':
      return <CalendarPage />

    case 'analytics':
      return <AnalyticsPage />

    case 'finance':
      return <FinancePage />

    case 'invoice':
    case 'invoices':
      return <InvoicesPage />

    case 'projects':
    case 'project':
      return <ProjectsPage />

    case 'blog':
    case 'blogs':
      return <BlogPage />

    case 'catalogue':
    case 'catalog':
    case 'pricelist':
      return <CataloguePage />

    case 'crm':
    case 'leads':
      return <CrmPage onNavigate={handleNavigate} />

    case 'settings':
      return <SettingsPage />

    case 'support':
      return <SupportPage onNavigate={handleNavigate} />

    case 'content-hero':
    case 'content-about':
    case 'content-excellence':
    case 'content-project':
    case 'content-client-brand':
    case 'content-testimonials':
    case 'content-faq':
    case 'content-legal':
      return <WebsiteContentPage contentKey={activeMenu} />

    case 'privacy':
      return <LegalViewer initialTab="privacy" isEmbedded={true} />

    case 'terms':
      return <LegalViewer initialTab="terms" isEmbedded={true} />

    default:
      return <DashboardPage onNavigate={handleNavigate} />
  }
}

export { AdminLayout, Sidebar, Topbar }
