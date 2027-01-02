import React, { useState, useEffect, Suspense, lazy } from 'react'
import {
  HomePage,
  ContactUs,
  ProjectsDetailsPage,
  ProjectsPage,
  BlogPage,
  BlogDetailsPage,
  ServicePage,
  WebServicePage,
  MobileServicePage,
} from '@/pages/user'
import LegalViewer from '@/pages/legal/legalViewer'
import { ToastProvider } from '@/context/toastContext'
import { AuthProvider, useAuth } from '@/context/authContext'
import { StudioProfileProvider } from '@/context/studioProfileContext'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

const AdminLayout = lazy(() => import('@/components/admin/layouts/adminLayouts'))
const LoginPage = lazy(() => import('@/pages/auth/login'))
const MockupPreviewPage = lazy(() => import('@/pages/user/mockupPreview'))

function resolveRoute() {
  const rawHash = (window.location.hash || '').toLowerCase()
  const decodedHash = decodeURIComponent(rawHash).replace(/^#\//, '#')
  const hash = rawHash.replace(/^#\//, '#')
  const pathname = decodeURIComponent(window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/'

  // 1. Check hash first (if present and not a home section anchor)
  if (hash) {
    if (hash === '#privacy' || hash.startsWith('#privacy?') || hash.startsWith('#privacy/') || hash.startsWith('#privacy-')) return 'privacy'
    if (hash === '#terms' || hash.startsWith('#terms?') || hash.startsWith('#terms/') || hash.startsWith('#terms-')) return 'terms'
    if (hash === '#grove-portal' || hash.startsWith('#grove-portal?') || hash.startsWith('#grove-portal/')) return 'login'
    if (hash === '#login' || hash.startsWith('#login?') || hash.startsWith('#login/')) return 'hidden-login'
    if (hash === '#contact' || hash === '#contact-us' || hash.startsWith('#contact?') || hash.startsWith('#contact-us?') || hash.startsWith('#contact/') || hash.startsWith('#contact-us/')) return 'contact'
    if (
      hash === '#service-web' ||
      hash.startsWith('#service-web?') ||
      hash.startsWith('#service-web/') ||
      hash === '#services/web-development' ||
      hash.startsWith('#services/web-development?')
    ) {
      return 'service-web'
    }
    if (
      hash === '#service-mobile' ||
      hash.startsWith('#service-mobile?') ||
      hash.startsWith('#service-mobile/') ||
      hash === '#services/mobile-apps' ||
      hash.startsWith('#services/mobile-apps?')
    ) {
      return 'service-mobile'
    }
    if (
      hash === '#service' ||
      hash === '#services' ||
      hash.startsWith('#service/') ||
      hash.startsWith('#service?') ||
      hash.startsWith('#services/') ||
      hash.startsWith('#services?')
    ) {
      return 'service'
    }
    if (hash === '#projects' || hash.startsWith('#projects/') || hash.startsWith('#projects?')) return 'projects'
    if (hash === '#project' || hash.startsWith('#project/') || hash.startsWith('#project?')) return 'project'

    if (decodedHash === '#blog' || decodedHash === '#blog?' || hash === '#blog' || hash === '#blog?') return 'blog'

    if (
      decodedHash.startsWith('#blog -') ||
      decodedHash.startsWith('#blog-') ||
      decodedHash.startsWith('#blog/') ||
      hash.startsWith('#blog-') ||
      hash.startsWith('#blog/') ||
      hash.startsWith('#blog%20')
    ) {
      return 'blog-details'
    }

    if (hash === '#admin' || hash.startsWith('#admin/') || hash.startsWith('#admin?')) return 'admin'
    if (hash === '#mockup-preview' || hash.startsWith('#mockup-preview?')) return 'mockup-preview'
  }

  // 2. Support clean SEO URLs (/projects, /project/:slug, /blog, /blog/:slug, /contact, /privacy, /terms)
  if (pathname === '/privacy') return 'privacy'
  if (pathname === '/terms') return 'terms'
  if (pathname === '/grove-portal') return 'login'
  if (pathname === '/login') return 'hidden-login'
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin'
  if (pathname === '/contact' || pathname === '/contact-us') return 'contact'
  if (pathname === '/services/web-development' || pathname === '/service/web-development') {
    return 'service-web'
  }
  if (pathname === '/services/mobile-apps' || pathname === '/service/mobile-apps') {
    return 'service-mobile'
  }
  if (
    pathname === '/service' ||
    pathname === '/services' ||
    pathname.startsWith('/services/') ||
    pathname.startsWith('/service/')
  ) {
    return 'service'
  }
  if (pathname === '/projects') return 'projects'
  if (pathname === '/project' || pathname.startsWith('/project/') || pathname.startsWith('/projects/')) return 'project'
  if (pathname === '/blog') return 'blog'
  if (pathname === '/blog-details' || pathname.startsWith('/blog/')) return 'blog-details'
  if (pathname === '/mockup-preview') return 'mockup-preview'

  return 'home'
}

function AdminLoadingScreen() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <LiquidWaveSpinner
        size="lg"
        words={[
          'Loading Grove Studio ...',
          'Preparing experience ...',
          'Loading assets ...',
        ]}
      />
    </div>
  )
}

function AppContent() {
  const { isAuthenticated, isLoading, logout } = useAuth()
  const [currentRoute, setCurrentRoute] = useState(resolveRoute)

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentRoute(resolveRoute())
    }
    window.addEventListener('hashchange', handleLocationChange)
    window.addEventListener('popstate', handleLocationChange)
    return () => {
      window.removeEventListener('hashchange', handleLocationChange)
      window.removeEventListener('popstate', handleLocationChange)
    }
  }, [])

  const activeRoute =
    currentRoute === 'hidden-login'
      ? 'home'
      : !isLoading && currentRoute === 'admin' && !isAuthenticated
        ? 'login'
        : !isLoading && currentRoute === 'login' && isAuthenticated
          ? 'admin'
          : currentRoute

  useEffect(() => {
    if (currentRoute === 'hidden-login') {
      window.history.replaceState(null, '', '/')
      return
    }
    if (isLoading) return
    if (currentRoute === 'admin' && !isAuthenticated) {
      window.history.replaceState(null, '', '/grove-portal')
    } else if (currentRoute === 'login' && isAuthenticated) {
      window.history.replaceState(null, '', '/admin/dashboard')
    }
  }, [isAuthenticated, isLoading, currentRoute])

  // Only show full-page auth loading spinner on protected/auth routes so public pages render immediately for SEO crawlers
  if (isLoading && (activeRoute === 'admin' || activeRoute === 'login')) {
    return <AdminLoadingScreen />
  }

  if (activeRoute === 'privacy' || activeRoute === 'terms') {
    return (
      <LegalViewer
        initialTab={activeRoute}
        onBack={() => {
          if (window.history.length > 1) {
            window.history.back()
          } else if (isAuthenticated) {
            window.history.pushState(null, '', '/admin/dashboard')
            setCurrentRoute('admin')
          } else {
            window.history.pushState(null, '', '/')
            setCurrentRoute('home')
          }
        }}
      />
    )
  }

  if (activeRoute === 'contact') {
    return <ContactUs />
  }

  if (activeRoute === 'service-web') {
    return <WebServicePage />
  }

  if (activeRoute === 'service-mobile') {
    return <MobileServicePage />
  }

  if (currentRoute === 'service') {
    return <ServicePage />
  }

  if (currentRoute === 'project') {
    return <ProjectsDetailsPage />
  }

  if (activeRoute === 'projects') {
    return <ProjectsPage />
  }

  if (activeRoute === 'blog') {
    return <BlogPage />
  }

  if (activeRoute === 'blog-details') {
    return <BlogDetailsPage />
  }

  if (activeRoute === 'mockup-preview') {
    return (
      <Suspense fallback={<AdminLoadingScreen />}>
        <MockupPreviewPage />
      </Suspense>
    )
  }

  if (activeRoute === 'login') {
    return (
      <Suspense fallback={<AdminLoadingScreen />}>
        <LoginPage
          onLogin={() => {
            window.history.pushState(null, '', '/admin/dashboard')
            setCurrentRoute('admin')
          }}
        />
      </Suspense>
    )
  }

  if (activeRoute === 'admin') {
    return (
      <Suspense fallback={<AdminLoadingScreen />}>
        <AdminLayout
          onSignOut={async () => {
            await logout()
            window.history.pushState(null, '', '/login')
            setCurrentRoute('login')
          }}
        />
      </Suspense>
    )
  }

  return <HomePage />
}

export default function App() {
  return (
    <AuthProvider>
      <StudioProfileProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </StudioProfileProvider>
    </AuthProvider>
  )
}
