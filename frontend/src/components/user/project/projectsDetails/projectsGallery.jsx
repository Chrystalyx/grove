import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RemoteImage } from '@/components/user/shared'
import { cn } from '@/lib/utils'

function ArrowButton({ direction, onClick, label }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'absolute top-1/2 z-10 grid size-11 sm:size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white hover:text-forest shadow-lg',
        direction === 'prev' ? 'left-4 sm:left-6' : 'right-4 sm:right-6',
      )}
    >
      <Icon className="size-5" />
    </button>
  )
}

/** Floating card with the key facts of the project. */
function InfoCard({ info }) {
  const { t } = useTranslation()
  const rows = [
    { key: 'industry', label: t('projectPage.industry', 'Industry'), value: info.industry },
    { key: 'duration', label: t('projectPage.duration', 'Duration'), value: info.duration },
    { key: 'services', label: t('projectPage.services', 'Services'), value: info.services },
    { key: 'client', label: t('projectPage.client', 'Client'), value: info.client },
  ]

  return (
    <dl className="z-20 mt-4 w-full rounded-2xl bg-white p-6 shadow-xl ring-1 ring-forest/10 md:absolute md:bottom-6 md:right-6 lg:bottom-8 lg:right-8 md:mt-0 md:w-[350px] lg:w-[380px] md:rounded-3xl md:p-7 md:shadow-2xl">
      <div className="space-y-3 sm:space-y-3.5">
        {rows.map(({ key, label, value }) => (
          <div
            key={key}
            className="grid grid-cols-[105px_1fr] sm:grid-cols-[115px_1fr] items-center gap-3 text-sm sm:text-[15px]"
          >
            <dt className="font-normal text-forest/60">{label}</dt>
            <dd className="font-semibold text-forest leading-snug">{value}</dd>
          </div>
        ))}
      </div>
    </dl>
  )
}

/** Image slider with prev/next arrows, dots and the floating info card. */
export default function ProjectGallery({ title, images, info }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const total = images.length

  const prev = useCallback(
    () => setIndex((current) => (current - 1 + total) % total),
    [total],
  )
  const next = useCallback(
    () => setIndex((current) => (current + 1) % total),
    [total],
  )

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') prev()
      if (event.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      className="relative animate-fade-in"
    >
      <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/9] min-h-[440px] sm:min-h-[520px] lg:min-h-[600px] overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-forest/5 shadow-sm">
        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((src, i) => (
            <div
              key={src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${total}`}
              className="h-full min-w-full"
            >
              <RemoteImage
                src={src}
                alt={`${title} — ${i + 1}`}
                priority={i === 0}
                className="size-full object-cover object-center"
              />
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <ArrowButton
              direction="prev"
              onClick={prev}
              label={t('projectPage.prevSlide', 'Previous image')}
            />
            <ArrowButton
              direction="next"
              onClick={next}
              label={t('projectPage.nextSlide', 'Next image')}
            />

            <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`${t('projectPage.goToSlide', 'Go to image')} ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    'h-2 cursor-pointer rounded-full transition-all duration-300',
                    i === index ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80',
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <InfoCard info={info} />
    </section>
  )
}
