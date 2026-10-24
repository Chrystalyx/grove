import React, { useState, useEffect } from 'react'
import AdminLayout from '@/pages/layouts/adminLayouts'
import LoginPage from '@/pages/auth/login'
import { LandingPage, ContactUs, ProjectPage, ProjectsPage } from '@/pages/user'
import LegalViewer from '@/pages/legal/legalViewer'
import { ToastProvider } from '@/context/toastContext'
import { AuthProvider, useAuth } from '@/context/authContext'

function resolveRoute() {
  const rawHash = (window.location.hash || '').toLowerCase()
  const hash = rawHash.replace(/^#\//, '#')

  if (hash === '#privacy' || hash.startsWith('#privacy?') || hash.startsWith('#privacy/') || hash.startsWith('#privacy-')) return 'privacy'
  if (hash === '#terms' || hash.startsWith('#terms?') || hash.startsWith('#terms/') || hash.startsWith('#terms-')) return 'terms'
  if (hash === '#login' || hash.startsWith('#login?') || hash.startsWith('#login/')) return 'login'
  if (hash === '#contact' || hash === '#contact-us' || hash.startsWith('#contact?') || hash.startsWith('#contact-us?') || hash.startsWith('#contact/') || hash.startsWith('#contact-us/')) return 'contact'
  if (hash === '#projects' || hash === '#portfolio' || hash.startsWith('#projects/') || hash.startsWith('#projects?') || hash.startsWith('#portfolio/')) return 'projects'
  if (hash === '#project' || hash.startsWith('#project/') || hash.startsWith('#project?')) return 'project'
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
      <div className="min-h-screen w-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Loading Grove Studio...
          </p>
        </div>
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
    return <ProjectPage />
  }

  if (currentRoute === 'projects') {
    return <ProjectsPage />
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

  return <LandingPage />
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
