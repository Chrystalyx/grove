import UserLayout from '@/components/user/layouts/userLayouts'
import {
  ServiceHero,
  ServiceSpotlight,
  ServiceCatalog,
  ServiceComparison,
  ServiceCta,
  navigateToRoute,
  useServicePageShell,
} from '@/components/user/service'

export default function WebServicePage() {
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

  return (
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

        <ServiceCta
          onNavigateContact={() => navigateToRoute('#contact')}
          onNavigateEstimate={() => navigateToRoute('#estimate')}
        />
      </main>
    </UserLayout>
  )
}

