import { useRef } from 'react'
import UserLayout from '@/components/user/layouts/userLayouts'
import {
  ServiceHero,
  ServiceOverviewPillars,
  ServiceComparison,
  navigateToRoute,
  useServicePageShell,
  useServiceReveals,
} from '@/components/user/service'

export default function ServicePage() {
  const rootRef = useRef(null)

  useServicePageShell({
    titleId: 'Layanan Pembuatan & Redesign Website, Aplikasi HP | Grove',
    titleEn: 'Web Development, Website Redesign & Mobile Apps | Grove',
    descriptionId:
      'Jelajahi 6 paket website (landing page, company profile 2–5 halaman, korporat 6–10 halaman statis/CMS & redesign) serta 6 solusi aplikasi Android & iOS dari Grove.',
    descriptionEn:
      'Explore 6 website packages (static/CMS landing pages, 2–5 page company profiles, 6–10 page corporate sites & redesigns) plus 6 Android & iOS app solutions by Grove.',
    path: '/services',
  })

  useServiceReveals(rootRef)

  return (
    <div ref={rootRef}>
      <UserLayout>
        <main id="main-content" className="relative isolate overflow-x-clip bg-eggwhite">
          <ServiceHero
            mode="overview"
            onNavigateContact={() => navigateToRoute('#contact')}
            onNavigateEstimate={() => navigateToRoute('#estimate')}
          />

          <ServiceOverviewPillars />

          <ServiceComparison showStandards showMatrix />
        </main>
      </UserLayout>
    </div>
  )
}
