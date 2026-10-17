import React, { useState, useEffect } from 'react'
import AdminLayout from '@/pages/layouts/adminLayouts'
import LoginPage from '@/pages/auth/login'
import { ToastProvider } from '@/context/toastContext'

export default function App() {
  const [currentRoute, setCurrentRoute] = useState(() => {
    return window.location.hash === '#login' ? 'login' : 'admin'
  })

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#login') {
        setCurrentRoute('login')
      } else {
        setCurrentRoute('admin')
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return (
    <ToastProvider>
      {currentRoute === 'login' ? (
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

