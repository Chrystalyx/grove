import React, { useState, useEffect } from 'react'
import AdminLayout from '@/pages/layouts/adminLayouts'
import LoginPage from '@/pages/auth/login'
import { LandingPage, ContactUs } from '@/pages/user'
import { ToastProvider } from '@/context/toastContext'

// Hash routes: '#login' → login, '#home' → public landing page, '#contact' → contact page, anything else → admin
function resolveRoute() {
  const { hash } = window.location
  if (hash === '#login') return 'login'
  if (hash === '#home') return 'home'
  if (hash === '#contact' || hash === '#contact-us') return 'contact'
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
