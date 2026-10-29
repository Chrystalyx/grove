import React, { useState } from 'react'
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
} from '@/pages/admin'
import LegalViewer from '@/pages/legal/legalViewer'

const CONTENT_TITLES = {
  'projects': 'Portfolio & Case Studies',
  'blog': 'Blog & Engineering Notes',
  'content-hero': 'Website Content / Hero Banner',
  'content-about': 'Website Content / About Us',
  'content-excellence': 'Website Content / Excellence',
  'content-project': 'Website Content / Project',
  'content-client-brand': 'Website Content / Client & Brand',
  'content-faq': 'Website Content / FAQ',
  'content-legal': 'Website Content / Legal & PDP Compliance',
  'privacy': 'Legal & Compliance / Privacy Policy (UU PDP No. 27/2022)',
  'terms': 'Legal & Compliance / Terms and Conditions of Service',
}

export default function AdminLayout({ children, onSignOut = () => {} }) {
  const [activeMenu, setActiveMenu] = useState('dashboard')
  const [selectedWorkspace, setSelectedWorkspace] = useState(null)
  const [taskViewMode, setTaskViewMode] = useState('kanban') // 'kanban' | 'list'
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  const handleSelectMenu = (menuId) => {
    setActiveMenu(menuId)
    if (menuId === 'workspace') {
      setSelectedWorkspace(null)
    }
  }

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
              setActiveMenu={setActiveMenu}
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
  setActiveMenu,
  selectedWorkspace,
  setSelectedWorkspace,
  taskViewMode,
  setTaskViewMode,
}) {
  const handleNavigate = (menuId) => {
    setActiveMenu(menuId)
    if (menuId === 'workspace') {
      setSelectedWorkspace(null)
    }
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

    case 'content-hero':
    case 'content-about':
    case 'content-excellence':
    case 'content-project':
    case 'content-client-brand':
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
