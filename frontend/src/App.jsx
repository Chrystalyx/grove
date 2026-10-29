import React, { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/layouts/adminLayouts'
import LoginPage from '@/pages/auth/login'
import { HomePage, ContactUs, ProjectsDetailsPage, ProjectsPage, BlogPage, BlogDetailsPage } from '@/pages/user'
import LegalViewer from '@/pages/legal/legalViewer'
import { ToastProvider } from '@/context/toastContext'
import { AuthProvider, useAuth } from '@/context/authContext'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

function resolveRoute() {
  const rawHash = (window.location.hash || '').toLowerCase()
  const decoded = decodeURIComponent(rawHash).replace(/^#\//, '#')
  const hash = rawHash.replace(/^#\//, '#')

  if (hash === '#privacy' || hash.startsWith('#privacy?') || hash.startsWith('#privacy/') || hash.startsWith('#privacy-')) return 'privacy'
  if (hash === '#terms' || hash.startsWith('#terms?') || hash.startsWith('#terms/') || hash.startsWith('#terms-')) return 'terms'
  if (hash === '#login' || hash.startsWith('#login?') || hash.startsWith('#login/')) return 'login'
  if (hash === '#contact' || hash === '#contact-us' || hash.startsWith('#contact?') || hash.startsWith('#contact-us?') || hash.startsWith('#contact/') || hash.startsWith('#contact-us/')) return 'contact'
  if (hash === '#projects' || hash.startsWith('#projects/') || hash.startsWith('#projects?')) return 'projects'
  if (hash === '#project' || hash.startsWith('#project/') || hash.startsWith('#project?')) return 'project'

  // Exact blog list match
  if (decoded === '#blog' || decoded === '#blog?' || hash === '#blog' || hash === '#blog?') return 'blog'

  // Blog article detail match: e.g. #blog - Title, #blog-Title, #blog/Title, #blog-details
  if (
    decoded.startsWith('#blog -') ||
    decoded.startsWith('#blog-') ||
    decoded.startsWith('#blog/') ||
    hash.startsWith('#blog-') ||
    hash.startsWith('#blog/') ||
    hash.startsWith('#blog%20')
  ) {
    return 'blog-details'
  }

  if (hash === '#admin' || hash.startsWith('#admin/') || hash.startsWith('#admin?')) return 'admin'

  return 'home'
}

function AppContent() {
  const { isAuthenticated, isLoading, logout } = useAuth()
  const [currentRoute, setCurrentRoute] = useState(resolveRoute)

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(resolveRoute())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      if (currentRoute === 'admin' && !isAuthenticated) {
        window.location.hash = '#login'
        setCurrentRoute('login')
      } else if (currentRoute === 'login' && isAuthenticated) {
        window.location.hash = '#admin'
        setCurrentRoute('admin')
      }
    }
  }, [isAuthenticated, isLoading, currentRoute])

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
        <LiquidWaveSpinner
          size="lg"
          words={[
            "Loading Grove Studio ...",
            "Preparing experience ...",
            "Loading assets ...",
          ]}
        />
      </div>
    )
  }

  if (currentRoute === 'privacy' || currentRoute === 'terms') {
    return (
      <LegalViewer
        initialTab={currentRoute}
        onBack={() => {
          if (window.history.length > 1) {
            window.history.back()
          } else if (isAuthenticated) {
            window.location.hash = '#admin'
            setCurrentRoute('admin')
          } else {
            window.location.hash = '#home'
            setCurrentRoute('home')
          }
        }}
      />
    )
  }

  if (currentRoute === 'contact') {
    return <ContactUs />
  }

  if (currentRoute === 'project') {
    return <ProjectsDetailsPage />
  }

  if (currentRoute === 'projects') {
    return <ProjectsPage />
  }

  if (currentRoute === 'blog') {
    return <BlogPage />
  }

  if (currentRoute === 'blog-details') {
    return <BlogDetailsPage />
  }

  if (currentRoute === 'login') {
    return (
      <LoginPage
        onLogin={() => {
          window.location.hash = '#admin'
          setCurrentRoute('admin')
        }}
      />
    )
  }

  if (currentRoute === 'admin') {
    if (!isAuthenticated) {
      return (
        <LoginPage
          onLogin={() => {
            window.location.hash = '#admin'
            setCurrentRoute('admin')
          }}
        />
      )
    }
    return (
      <AdminLayout
        onSignOut={async () => {
          await logout()
          window.location.hash = '#login'
          setCurrentRoute('login')
        }}
      />
    )
  }

  return <HomePage />
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  )
}
