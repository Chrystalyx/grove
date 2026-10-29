import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { testimonials } from '@/components/user/landingData'
import { gsap, useGsap } from '@/components/user/animations'
import { Container, RemoteImage, SectionHeading } from '@/components/user/shared'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

const AUTOPLAY_MS = 7000

export default function Testimonials() {
  const { t } = useTranslation()
  const rootRef = useRef(null)
  const [api, setApi] = useState(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!api) return undefined

    const onSelect = () => setIndex(api.selectedScrollSnap())
    onSelect()
    api.on('select', onSelect)
    api.on('reInit', onSelect)
    return () => {
      api.off('select', onSelect)
      api.off('reInit', onSelect)
    }
  }, [api])

  // Simple autoplay that pauses while the user hovers / focuses the carousel
  useEffect(() => {
    if (!api || paused) return undefined
    const timer = setInterval(() => api.scrollNext(), AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [api, paused])

  // Animate the active slide's content whenever the slide changes
  useGsap(
    (scope) => {
      const slide = scope.querySelectorAll('[data-slide]')[index]
      if (!slide) return
      gsap.fromTo(
        slide.querySelectorAll('[data-slide-anim]'),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.1,
          overwrite: true,
        },
      )
    },
    rootRef,
    [index],
  )

  return (
    <section id="testimonials" ref={rootRef} className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow={t('testimonials.eyebrow')}
          title={t('testimonials.title')}
          description={t('testimonials.subtitle')}
        />

        <div
          data-reveal
          data-delay="0.1"
          className="mt-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <Carousel setApi={setApi} opts={{ loop: true, align: 'start' }}>
            <CarouselContent>
              {testimonials.map((item) => (
                <CarouselItem key={item.name}>
                  <figure
                    data-slide
                    className="grid items-center gap-8 overflow-hidden rounded-4xl bg-paper p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12"
                  >
                    <div className="lg:col-span-7">
                      <span
                        data-slide-anim
                        className="grid size-14 place-items-center rounded-2xl bg-forest text-lime-400"
                      >
                        <Quote className="size-7 fill-current" />
                      </span>

                      <div
                        data-slide-anim
                        className="mt-6 flex items-center gap-1 text-amber-500"
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="size-5 fill-current" />
                        ))}
                      </div>

                      <blockquote
                        data-slide-anim
                        className="mt-5 text-xl font-medium leading-snug tracking-tight text-forest text-pretty sm:text-2xl lg:text-[1.75rem]"
                      >
                        “{item.quote}”
                      </blockquote>

                      <figcaption data-slide-anim className="mt-8">
                        <p className="text-lg font-semibold text-forest">
                          {item.name}
                        </p>
                        <p className="text-sm text-forest/60">{item.role}</p>
                      </figcaption>
                    </div>

                    <div className="lg:col-span-5">
                      <div className="relative mx-auto aspect-4/5 max-w-sm overflow-hidden rounded-4xl bg-forest lg:max-w-none">
                        <RemoteImage
                          src={item.image}
                          alt={`Portrait of ${item.name}`}
                          className="size-full"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-linear-to-t from-forest/50 via-transparent to-transparent"
                        />
                        <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/90 p-4 backdrop-blur-md">
                          <p className="text-sm font-semibold text-forest">
                            {item.name}
                          </p>
                          <p className="text-xs text-forest/60">{item.role}</p>
                        </div>
                      </div>
                    </div>
                  </figure>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <div className="mt-8 flex items-center justify-between">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Choose testimonial"
            >
              {testimonials.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={index === i}
                  aria-label={`Show testimonial from ${item.name}`}
                  onClick={() => api?.scrollTo(i)}
                  className={cn(
                    'h-2.5 rounded-full transition-all duration-300',
                    index === i
                      ? 'w-10 bg-forest'
                      : 'w-2.5 bg-forest/20 hover:bg-forest/40',
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="mr-2 hidden text-sm font-medium tabular-nums text-forest/50 sm:block">
                {String(index + 1).padStart(2, '0')} /{' '}
                {String(testimonials.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => api?.scrollPrev()}
                aria-label="Previous testimonial"
                className="grid size-12 place-items-center rounded-full border border-forest/15 text-forest transition-colors hover:bg-forest hover:text-white"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => api?.scrollNext()}
                aria-label="Next testimonial"
                className="grid size-12 place-items-center rounded-full bg-lime-400 text-forest transition-colors hover:bg-lime-300"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
