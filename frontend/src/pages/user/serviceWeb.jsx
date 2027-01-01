import { useRef } from 'react'
import UserLayout from '@/components/user/layouts/userLayouts'
import {
  ServiceHero,
  ServiceSpotlight,
  ServiceCatalog,
  ServiceComparison,
  navigateToRoute,
  useServicePageShell,
  useServiceReveals,
} from '@/components/user/service'

export default function WebServicePage() {
  const rootRef = useRef(null)

  useServicePageShell({
    titleId: 'Jasa Pembuatan & Redesign Website (Statis & CMS) | Grove',
    titleEn: 'Web Development & Website Redesign (Static & CMS) | Grove',
    descriptionId:
      'Pilih paket landing page statis/CMS, company profile 2–5 halaman, website korporat 6–10 halaman, hingga redesign website lama yang cepat & ramah SEO bersama Grove.',
    descriptionEn:
      'Choose static or CMS landing pages, 2–5 page company profiles, 6–10 page corporate websites, or full website redesign engineered for speed and SEO by Grove.',
    path: '/services/web-development',
    pillarId: 'web',
  })

  useServiceReveals(rootRef)

  return (
    <div ref={rootRef}>
      <UserLayout>
        <main id="main-content" className="relative isolate overflow-x-clip bg-eggwhite">
          <ServiceHero
            mode="detail"
            activePillar="web"
            onNavigateContact={() => navigateToRoute('#contact')}
            onNavigateEstimate={() => navigateToRoute('#estimate')}
          />

          <ServiceSpotlight activePillar="web" />

          <ServiceCatalog
            activePillar="web"
            onNavigateContact={() => navigateToRoute('#contact')}
            onNavigateEstimate={() => navigateToRoute('#estimate')}
          />

          <ServiceComparison showStandards showMatrix={false} />
        </main>
      </UserLayout>
    </div>
  )
}
