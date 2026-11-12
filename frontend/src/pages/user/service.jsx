import UserLayout from '@/components/user/layouts/userLayouts'
import {
  ServiceHero,
  ServiceOverviewPillars,
  ServiceComparison,
  ServiceCta,
  navigateToRoute,
  useServicePageShell,
} from '@/components/user/service'

export default function ServicePage() {
  useServicePageShell({
    titleId: 'Katalog Layanan Website Bisnis & Aplikasi HP | Grove',
    titleEn: 'Service Catalog: Business Websites & Mobile Apps | Grove',
    descriptionId:
      'Pilih layanan pembuatan website profil bisnis, toko online otomatis, sistem kerja kantor, serta aplikasi HP Android & iPhone yang siap pakai bersama Grove.',
    descriptionEn:
      'Choose done-for-you business websites, automated online stores, office management systems, and ready-to-use Android & iPhone mobile apps with Grove.',
    path: '/services',
  })

  return (
    <UserLayout>
      <main id="main-content" className="relative isolate overflow-x-clip bg-eggwhite">
        <ServiceHero
          mode="overview"
          onNavigateContact={() => navigateToRoute('#contact')}
          onNavigateEstimate={() => navigateToRoute('#estimate')}
        />

        <ServiceOverviewPillars />

        <ServiceComparison showStandards showMatrix />

        <ServiceCta
          onNavigateContact={() => navigateToRoute('#contact')}
          onNavigateEstimate={() => navigateToRoute('#estimate')}
        />
      </main>
    </UserLayout>
  )
}
