import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import {
  ScrollTrigger,
  startSmoothScroll,
  useLandingReveals,
} from '@/components/user'
import {
  Hero,
  AboutUs,
  LogoCloud,
  Services,
  Estimate,
  Process,
  Testimonials,
  Faq,
} from '@/components/user/home'
import UserLayout from '@/components/user/layouts/userLayouts'

export default function HomePage() {
  const { i18n } = useTranslation()
  const rootRef = useRef(null)

  // Scroll-triggered reveals, counters and parallax for every section
  useLandingReveals(rootRef)

  useEffect(() => {
    const html = document.documentElement
    const previousTitle = document.title
    const hadDarkMode = html.classList.contains('dark')

    // The landing page is designed as a light theme; park the admin dark mode meanwhile.
    html.classList.remove('dark')
    document.title = 'Grove — Building Future-Ready Tech Solutions'
    window.scrollTo(0, 0)

    const stopSmoothScroll = startSmoothScroll()

    // Remote images can shift layout once loaded — keep trigger positions accurate.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const refreshTimer = setTimeout(refresh, 800)

    // Recalculate ScrollTrigger on language change
    const onLanguageChanged = () => {
      setTimeout(refresh, 100)
    }
    i18n.on('languageChanged', onLanguageChanged)

    return () => {
      clearTimeout(refreshTimer)
      window.removeEventListener('load', refresh)
      i18n.off('languageChanged', onLanguageChanged)
      stopSmoothScroll()
      document.title = previousTitle
      if (hadDarkMode) html.classList.add('dark')
    }
  }, [i18n])

  return (
    <div ref={rootRef}>
      <UserLayout>
        <main>
          <Hero />
          <AboutUs />
          <LogoCloud />
          <Services />
          <Estimate />
          <Process />
          <Testimonials />
          <Faq />
        </main>
      </UserLayout>
    </div>
  )
}
