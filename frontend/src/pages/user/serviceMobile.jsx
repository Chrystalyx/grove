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

export default function MobileServicePage() {
  useServicePageShell({
    titleId: 'Jasa Pembuatan Aplikasi HP Android & iPhone | Grove',
    titleEn: 'Android & iPhone Mobile App Development | Grove',
    descriptionId:
      'Layanan pembuatan aplikasi HP Android & iOS untuk pemesanan pelanggan, tugas tim lapangan, program poin member, dan pemantauan bisnis pemilik usaha.',
    descriptionEn:
      'Android & iOS mobile app development for customer bookings, field team tasks, member loyalty rewards, and business owner oversight.',
    path: '/services/mobile-apps',
    pillarId: 'mobile',
  })

  return (
    <UserLayout>
      <main id="main-content" className="relative isolate overflow-x-clip bg-eggwhite">
        <ServiceHero
          mode="detail"
          activePillar="mobile"
          onNavigateContact={() => navigateToRoute('#contact')}
          onNavigateEstimate={() => navigateToRoute('#estimate')}
        />

        <ServiceSpotlight activePillar="mobile" />

        <ServiceCatalog
          activePillar="mobile"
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

