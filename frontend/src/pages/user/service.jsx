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
    titleId: 'Layanan Pembuatan & Redesign Website, Aplikasi HP | Grove',
    titleEn: 'Web Development, Website Redesign & Mobile Apps | Grove',
    descriptionId:
      'Jelajahi 6 paket website (landing page, company profile 2–5 halaman, korporat 6–10 halaman statis/CMS & redesign) serta 6 solusi aplikasi Android & iOS dari Grove.',
    descriptionEn:
      'Explore 6 website packages (static/CMS landing pages, 2–5 page company profiles, 6–10 page corporate sites & redesigns) plus 6 Android & iOS app solutions by Grove.',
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
