import React, { useState, useEffect } from 'react'
import AdminLayout from '@/pages/layouts/adminLayouts'
import LoginPage from '@/pages/auth/login'
import { LandingPage, ContactUs, ProjectPage } from '@/pages/user'
import LegalViewer from '@/pages/legal/legalViewer'
import { ToastProvider } from '@/context/toastContext'
import { AuthProvider, useAuth } from '@/context/authContext'

function resolveRoute() {
  const rawHash = (window.location.hash || '').toLowerCase()
  const hash = rawHash.replace(/^#\//, '#')

  if (hash === '#login' || hash.startsWith('#login?')) return 'login'
  if (hash === '#home' || hash.startsWith('#home?')) return 'home'
  if (hash === '#contact' || hash === '#contact-us' || hash.startsWith('#contact?') || hash.startsWith('#contact-us?')) return 'contact'
  if (hash === '#project' || hash.startsWith('#project/') || hash.startsWith('#project?')) return 'project'
  return 'admin'
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState(resolveRoute)

  useEffect(() => {
    const handleHashChange = () => setCurrentRoute(resolveRoute())
function AppContent() {
  const { isAuthenticated, isLoading, logout } = useAuth()
  const [currentRoute, setCurrentRoute] = useState(() => {
    const hash = window.location.hash
    if (hash === '#privacy') return 'privacy'
    if (hash === '#terms') return 'terms'
    return hash === '#login' ? 'login' : 'admin'
  })

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash
      if (hash === '#privacy') {
        setCurrentRoute('privacy')
      } else if (hash === '#terms') {
        setCurrentRoute('terms')
      } else if (hash === '#login') {
        setCurrentRoute('login')
      } else {
        setCurrentRoute(isAuthenticated ? 'admin' : 'login')
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [isAuthenticated])

  useEffect(() => {
    if (!isLoading) {
      if (currentRoute === 'privacy' || currentRoute === 'terms') {
        return
      }
      if (!isAuthenticated && currentRoute !== 'login') {
        window.location.hash = '#login'
        setCurrentRoute('login')
      } else if (isAuthenticated && currentRoute === 'login') {
        window.location.hash = ''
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
          if (isAuthenticated) {
            window.location.hash = ''
            setCurrentRoute('admin')
          } else {
            window.location.hash = '#login'
            setCurrentRoute('login')
          }
        }}
      />
    )
  }

  return (
    <ToastProvider>
      {currentRoute === 'home' ? (
        <LandingPage />
      ) : currentRoute === 'contact' ? (
        <ContactUs />
      ) : currentRoute === 'project' ? (
        <ProjectPage />
      ) : currentRoute === 'login' ? (
    <>
      {currentRoute === 'login' || !isAuthenticated ? (
        <LoginPage
          onLogin={() => {
            window.location.hash = ''
            setCurrentRoute('admin')
          }}
        />
      ) : (
        <AdminLayout
          onSignOut={async () => {
            await logout()
            window.location.hash = '#login'
            setCurrentRoute('login')
          }}
        />
      )}
    </>
  )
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


