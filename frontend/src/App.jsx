import React, { useState, useEffect } from 'react'
import AdminLayout from '@/pages/layouts/adminLayouts'
import LoginPage from '@/pages/auth/login'
import { LandingPage, ContactUs, ProjectPage } from '@/pages/user'
import { ToastProvider } from '@/context/toastContext'

// Hash routes: '#login' → login, '#home' → public landing page, '#contact' → contact page,
// '#project' / '#project/<slug>' → project detail page, '#/project' → project detail page, anything else → admin
function resolveRoute() {
  const rawHash = (window.location.hash || '').toLowerCase()
  // Buang leading slash jika ada, contoh: '#/project' -> '#project'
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
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return (
    <ToastProvider>
      {currentRoute === 'home' ? (
        <LandingPage />
      ) : currentRoute === 'contact' ? (
        <ContactUs />
      ) : currentRoute === 'project' ? (
        <ProjectPage />
      ) : currentRoute === 'login' ? (
        <LoginPage
          onLogin={() => {
            window.location.hash = ''
            setCurrentRoute('admin')
          }}
        />
      ) : (
        <AdminLayout
          onSignOut={() => {
            window.location.hash = '#login'
            setCurrentRoute('login')
          }}
        />
      )}
    </ToastProvider>
  )
}
