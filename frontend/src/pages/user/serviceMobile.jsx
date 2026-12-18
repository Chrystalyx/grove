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
    titleId: 'Jasa Pembuatan Aplikasi Android & iOS Bisnis | Grove',
    titleEn: 'Custom Android & iOS Mobile App Development | Grove',
    descriptionId:
      'Pembuatan aplikasi Android & iPhone untuk pemesanan & reservasi, toko online, membership poin, operasional lapangan GPS, pantauan bisnis, dan layanan pelanggan.',
    descriptionEn:
      'Custom Android & iOS apps for customer bookings, mobile stores, loyalty rewards, GPS field operations, executive monitoring, and real-time customer support.',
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

