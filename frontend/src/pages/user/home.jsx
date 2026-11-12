import { useEffect, useRef, useMemo } from 'react'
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
import { faqs } from '@/components/user/landingData'
import UserLayout from '@/components/user/layouts/userLayouts'
import { usePageSeo, SITE_URL } from '@/lib/seo'

export default function HomePage() {
  const { i18n } = useTranslation()
  const rootRef = useRef(null)

  const homeSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    }),
    [],
  )

  usePageSeo({
    titleId: 'Jasa Pembuatan Website & Aplikasi Mobile | Software House | Grove',
    titleEn: 'Web & Mobile App Development Studio | Custom Software | Grove',
    descriptionId:
      'Grove adalah software house & studio rekayasa perangkat lunak untuk jasa pembuatan website, aplikasi mobile iOS & Android, platform SaaS, dan arsitektur cloud berkinerja tinggi.',
    descriptionEn:
      'Grove designs, builds, and scales high-performance web applications, native-quality iOS & Android mobile apps, SaaS platforms, and cloud architectures for ambitious companies.',
    path: '/',
    schema: homeSchema,
  })

  // Scroll-triggered reveals, counters and parallax for every section
  useLandingReveals(rootRef)

  useEffect(() => {
    const html = document.documentElement
    const hadDarkMode = html.classList.contains('dark')

    // The landing page is designed as a light theme; park the admin dark mode meanwhile.
    html.classList.remove('dark')

    const stopSmoothScroll = startSmoothScroll()

    const hashTarget = decodeURIComponent(window.location.hash || '').replace(/^#\/?/, '').toLowerCase()
    if (hashTarget && hashTarget !== 'home' && document.getElementById(hashTarget)) {
      setTimeout(() => {
        document.getElementById(hashTarget)?.scrollIntoView({ behavior: 'smooth' })
      }, 160)
    } else {
      window.scrollTo(0, 0)
    }

    // Remote images can shift layout once loaded; keep trigger positions accurate.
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
      if (hadDarkMode) html.classList.add('dark')
    }
  }, [i18n])

  return (
    <div ref={rootRef}>
      <UserLayout>
        <main className="relative isolate overflow-x-clip bg-eggwhite">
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
