import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import 'lenis/dist/lenis.css'
import {
  ScrollTrigger,
  startSmoothScroll,
  useLandingReveals,
  Hero,
  AboutStats,
  LogoCloud,
  Services,
  Portfolio,
  Process,
  Estimate,
  Testimonials,
  Faq,
} from '@/components/user'
import { Container, SectionHeading } from '@/components/user/shared'
import { MacbookPro } from '@/components/ui/MacbookProUI'
import { Iphone16Pro } from '@/components/ui/IphoneUI'
import UserLayout from '@/pages/layouts/userLayouts'

export default function LandingPage() {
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
          <AboutStats />
          <LogoCloud />
          <Services />
          <Portfolio />
          <Process />
          <Estimate />
          <Testimonials />
          <Faq />

          <section id="device-preview" className="border-t border-forest/10 bg-sand/30 py-20 sm:py-28">
            <Container>
              <SectionHeading
                align="center"
                eyebrow="Device Mockups"
                title="Mockup Showcase"
                description="Preview visual komponen Macbook Pro dan iPhone 16 Pro SVG responsif sebelum bagian footer."
              />
              <div className="mt-12 flex justify-center">
                <MacbookPro
                  width={800}
                  height={492}
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80"
                  className="w-full max-w-4xl h-auto drop-shadow-2xl"
                />
              </div>

              {/* iPhone 16 Pro displayed below Macbook Pro */}
              <div className="mt-16 pt-12 border-t border-forest/10 flex flex-col items-center">
                <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest/10 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest/70 shadow-sm">
                  iPhone 16 Pro Preview
                </span>
                <div className="flex justify-center">
                  <Iphone16Pro
                    width={260}
                    height={520}
                    src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80"
                    className="h-auto w-64 drop-shadow-2xl"
                  />
                </div>
              </div>
            </Container>
          </section>
        </main>
      </UserLayout>
    </div>
  )
}
