import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { DotPattern } from '@/components/user/shared'

import logoGrove from '@/assets/Logo_Grove.png'
import useApi from '@/hooks/useApi'
import { websiteContentService } from '@/services/index'

export default function AboutUs({ className }) {
  const { i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')
  const { data: cmsData } = useApi(
    () => websiteContentService.getContent({ section: 'content-about' }),
    { deps: [] }
  )
  const aboutCms =
    cmsData?.data?.sections?.['content-about'] ||
    cmsData?.sections?.['content-about'] ||
    {}

  const heading = aboutCms.about_title?.value || (isId ? 'Tentang Grove' : 'About Grove')
  const description = aboutCms.about_story?.value || (isId
    ? 'Kami adalah studio rekayasa perangkat lunak modern yang merancang, membangun, dan menskalakan aplikasi web dan mobile berkinerja tinggi untuk perusahaan yang siap bertumbuh.'
    : 'We are a modern software engineering studio that designs, builds, and scales high-performance web platforms and native mobile applications for ambitious companies.')

  const images = [
    {
      src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
      alt: 'Grove modern collaborative engineering workspace',
    },
    {
      src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
      alt: 'Grove cross-functional sprint session',
    },
  ]

  const breakout = {
    title: isId ? 'Solusi Digital Skala Enterprise' : 'Future-Ready Digital Engineering',
    description: isId
      ? 'Dari pembuatan MVP, redesign website lama, hingga sistem bisnis skala besar, kami menyatukan arsitektur teknis tangguh dan standar desain terbaik.'
      : 'From early-stage MVPs and website redesigns to scalable business platforms, we bridge resilient engineering architecture with premium design craftsmanship.',
    buttonText: isId ? 'Konsultasi Sekarang' : 'Start a Conversation',
    buttonHref: '#contact',
  }

  const sections = [
    {
      title: isId ? 'Visi Rekayasa Kami' : 'Our Engineering Vision',
      content: isId
        ? 'Di era digital yang bergerak cepat, bisnis membutuhkan fondasi teknologi yang tangguh, cepat, dan tahan uji. Solusi instan sering kali menimbulkan beban teknis (technical debt) yang memperlambat inovasi.\n\nKami percaya bahwa teknologi seharusnya menjadi keunggulan kompetitif utama bagi bisnis Anda. Itulah mengapa setiap baris kode, arsitektur database, dan antarmuka pengguna yang kami bangun dirancang untuk performa jangka panjang dan skalabilitas tanpa batas.'
        : 'In a fast-evolving digital era, businesses require resilient, lightning-fast, and battle-tested software architecture. Generic templates and outdated websites often hold back trust and slow down growth.\n\nWe believe technology should be an unfair competitive advantage, not a bottleneck. That is why every line of code, database, and user interface we build or redesign is engineered for high performance, uncompromising security, and seamless scale.',
    },
    {
      title: isId ? 'Keahlian & Budaya Kerja' : 'Craftsmanship & Culture',
      content: isId
        ? 'Grove didukung oleh tim spesialis lintas disiplin: software engineers, arsitek sistem, dan desainer produk yang menjunjung tinggi keandalan dan hasil terukur.\n\nKami menerapkan sprint agile yang transparan dengan demo berkala, integrasi CI/CD modern, dan standar kode bersih. Tujuan kami adalah mewujudkan ide digital Anda menjadi produk siap pakai yang dicintai pengguna.'
        : 'Grove is powered by dedicated cross-functional squads: software engineers, system architects, and product designers dedicated to measurable excellence.\n\nWe work in transparent agile sprints with regular progress demos, automated CI/CD pipelines, and zero-compromise code standards. Our mission is to transform your product vision into a high-impact digital reality that users love.',
    },
  ]

  const handleCta = () => {
    window.location.hash = '#contact'
    const target = document.getElementById('contact')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section id="about" className={cn('relative bg-transparent py-20 sm:py-28', className)}>
      {/* Subtle unclipped transition wash + feathered dot grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-16 -bottom-20 -z-10"
      >
        <div className="absolute -right-32 top-16 size-112 rounded-full bg-lime-100/25 blur-[120px]" />
        <div className="absolute -left-32 bottom-8 size-96 rounded-full bg-emerald-100/25 blur-[120px]" />
        <DotPattern
          color="rgba(15,47,36,0.05)"
          size={28}
          className="mask-[radial-gradient(ellipse_55%_45%_at_82%_28%,black_15%,transparent_75%)]"
        />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-14 flex flex-col gap-5 lg:w-2/3">
          <div className="inline-flex items-center gap-2 rounded-full border border-forest/10 bg-forest/5 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest w-fit">
            <span className="size-1.5 rounded-full bg-lime-500 animate-pulse" />
            <span>{isId ? 'Profil Perusahaan' : 'Company Overview'}</span>
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-forest sm:text-5xl lg:text-6xl">
            {heading}
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-forest/70 md:text-xl">
            {description}
          </p>
        </div>

        {/* Gallery & Breakout Card */}
        <div className="grid gap-7 lg:grid-cols-3">
          {/* Main Photo */}
          <div className="overflow-hidden rounded-3xl border border-forest/10 bg-forest/5 lg:col-span-2">
            <img
              src={images[0].src}
              alt={images[0].alt}
              className="aspect-4/3 max-h-155 w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>

          {/* Right Column: Breakout Card + Secondary Photo */}
          <div className="flex flex-col gap-7 md:flex-row lg:flex-col">
            {/* Breakout Card */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-forest/10 bg-forest text-white p-7 sm:p-8 md:w-1/2 lg:w-auto shadow-xl shadow-forest/10 relative overflow-hidden group">
              {/* Soft ambient glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-lime-400/15 blur-2xl transition-transform duration-500 group-hover:scale-150"
              />

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <img
                    src={logoGrove}
                    alt="Grove Logo"
                    className="size-10 object-contain"
                  />
                  <span className="text-lg font-bold tracking-tight text-white">
                    Grove
                  </span>
                </div>

                <h3 className="text-xl font-bold tracking-tight text-white leading-snug">
                  {breakout.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  {breakout.description}
                </p>
              </div>

              <div className="relative z-10 pt-2">
                <button
                  type="button"
                  onClick={handleCta}
                  className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-5 py-2.5 text-xs sm:text-sm font-semibold text-forest transition-all hover:bg-lime-300 hover:scale-105 shadow-md cursor-pointer"
                >
                  <span>{breakout.buttonText}</span>
                  <ArrowUpRight className="size-4 stroke-[2.2]" />
                </button>
              </div>
            </div>

            {/* Secondary Photo */}
            <div className="overflow-hidden rounded-3xl border border-forest/10 bg-forest/5 md:w-1/2 lg:w-auto">
              <img
                src={images[1].src}
                alt={images[1].alt}
                className="aspect-4/3 w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>

        {/* Content Split Sections */}
        <div className="grid gap-12 sm:gap-16 pt-16 sm:pt-24 md:grid-cols-12">
          {sections[0] && (
            <div className="flex flex-col gap-4 md:col-span-6">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-forest">
                {sections[0].title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-forest/70 whitespace-pre-line">
                {sections[0].content}
              </p>
            </div>
          )}
          {sections[1] && (
            <div className="flex flex-col gap-4 md:col-span-6">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-forest">
                {sections[1].title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-forest/70 whitespace-pre-line">
                {sections[1].content}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
export { AboutUs }
