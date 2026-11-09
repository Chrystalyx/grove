import React, { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay, EffectFade, Keyboard } from 'swiper/modules'
import { RemoteImage } from '@/components/user/shared'

// Import official Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/effect-fade'

/** Floating card with the key facts of the project, docked at the bottom right of the hero like Veltro */
function InfoCard({ info = {} }) {
  const { t } = useTranslation()
  const rows = [
    { key: 'industry', label: t('projectPage.industry', 'Industry'), value: info.industry || 'Technology / SaaS' },
    { key: 'duration', label: t('projectPage.duration', 'Duration'), value: info.duration || '6 Months' },
    { key: 'services', label: t('projectPage.services', 'Services'), value: info.services || 'UI/UX Design' },
    { key: 'client', label: t('projectPage.client', 'Client'), value: info.client || 'Enterprise Client' },
  ]

  return (
    <div className="absolute bottom-0 z-20 w-full px-4 sm:px-0 sm:w-auto sm:right-16 md:right-24 lg:right-28 pointer-events-auto">
      <dl className="rounded-t-xl sm:rounded-t-2xl bg-white/95 backdrop-blur-md p-6 shadow-2xl ring-1 ring-forest/10 sm:px-8 sm:py-9 sm:min-w-[340px] md:min-w-[380px] space-y-3 sm:space-y-4">
        {rows.map(({ key, label, value }) => (
          <div
            key={key}
            className="grid grid-cols-12 gap-2 sm:gap-4 text-sm sm:text-base items-center"
          >
            <dt className="col-span-5 font-normal text-forest/65 sm:col-span-5">
              {label}
            </dt>
            <dd className="col-span-7 font-semibold text-forest sm:col-span-7">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/**
 * ProjectsGallery - Veltro Architecture powered by Swiper.js
 *
 * Media dimensions matching Veltro portfolio-1:
 *  - Mobile: h-[280px] (h-70)
 *  - Tablet: sm:h-[450px] (sm:h-112.5)
 *  - Desktop: md:h-[729px] (md:h-182.25)
 *
 * Configured with crossFade effect, autoplay, custom navigation, and keyboard support.
 */
export default function ProjectsGallery({ title, images = [], info = {} }) {
  const { t } = useTranslation()
  const [activeIndex, setActiveIndex] = useState(0)

  const validImages =
    Array.isArray(images) && images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1800']
  const total = validImages.length

  return (
    <section
      aria-label={title}
      className="relative animate-fade-in w-full overflow-hidden"
    >
      <div className="relative w-full h-[280px] sm:h-[450px] md:h-[729px] overflow-hidden rounded-[10px] md:rounded-2xl bg-forest/5 shadow-xl">
        {/* Swiper JS Carousel */}
        <Swiper
          modules={[Navigation, Autoplay, EffectFade, Keyboard]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={800}
          loop={total > 1}
          keyboard={{ enabled: true }}
          autoplay={{
            delay: 4500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          navigation={{
            prevEl: '.portfolio-slider-btn-prev',
            nextEl: '.portfolio-slider-btn-next',
          }}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          className="size-full"
        >
          {validImages.map((src, i) => (
            <SwiperSlide key={src + i} className="size-full overflow-hidden">
              <RemoteImage
                src={src}
                alt={`${title} — ${i + 1}`}
                priority={i === 0}
                className="h-[280px] sm:h-[450px] md:h-[729px] w-full object-cover object-center select-none"
              />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Navigation Arrow Buttons matching Veltro */}
        {total > 1 && (
          <>
            <button
              type="button"
              aria-label={t('projectPage.prevSlide', 'Previous slide')}
              className="portfolio-slider-btn-prev absolute left-4 sm:left-8 md:left-12 top-1/2 z-10 flex size-10 sm:size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-black/30 text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-lime-400 hover:text-forest hover:border-lime-400 shadow-xl disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="size-5 sm:size-6" />
            </button>
            <button
              type="button"
              aria-label={t('projectPage.nextSlide', 'Next slide')}
              className="portfolio-slider-btn-next absolute right-4 sm:right-8 md:right-12 top-1/2 z-10 flex size-10 sm:size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-black/30 text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-lime-400 hover:text-forest hover:border-lime-400 shadow-xl disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="size-5 sm:size-6" />
            </button>

            {/* Slide Index Badge */}
            <div className="absolute top-5 left-5 z-10 flex items-center gap-1.5 rounded-full bg-black/40 backdrop-blur-md px-3.5 py-1 text-xs font-medium text-white shadow-md ring-1 ring-white/15">
              <span>{activeIndex + 1}</span>
              <span className="opacity-40">/</span>
              <span>{total}</span>
            </div>
          </>
        )}

        {/* Anchored Veltro Floating Info Card */}
        <InfoCard info={info} />
      </div>
    </section>
  )
}
