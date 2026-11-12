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
    titleId: 'Jasa Pembuatan Website Bisnis, Toko Online & Sistem Kantor | Grove',
    titleEn: 'Business Websites, Online Stores & Office Systems | Grove',
    descriptionId:
      'Layanan pembuatan website company profile, toko online otomatis, sistem operasional kantor, dan portal pelanggan yang mudah digunakan tim maupun pelanggan Anda.',
    descriptionEn:
      'Professional company profile websites, automated online stores, office management dashboards, and customer portals built for everyday ease.',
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

