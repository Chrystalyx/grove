import { useEffect, useRef } from 'react'
import 'lenis/dist/lenis.css'
import {
  ScrollTrigger,
  startSmoothScroll,
  useLandingReveals,
  Navbar,
  Hero,
  AboutStats,
  Services,
  Portfolio,
  Process,
  Testimonials,
  CtaBanner,
  Faq,
  Contact,
  Footer,
} from '@/components/user'

export default function LandingPage() {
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

    return () => {
      clearTimeout(refreshTimer)
      window.removeEventListener('load', refresh)
      stopSmoothScroll()
      document.title = previousTitle
      if (hadDarkMode) html.classList.add('dark')
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className="min-h-screen overflow-x-clip bg-white font-sans text-forest antialiased selection:bg-lime-300 selection:text-forest"
    >
      <Navbar />
      <main>
        <Hero />
        <AboutStats />
        <Services />
        <Portfolio />
        <Process />
        <Testimonials />
        <CtaBanner />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
