import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay, EffectFade, Keyboard } from 'swiper/modules'
import { testimonials } from '@/components/user/landingData'
import { gsap, useGsap } from '@/components/user/animations'
import { Container, DotPattern, RemoteImage, SectionHeading } from '@/components/user/shared'
import { cn } from '@/lib/utils'

// Swiper official styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/effect-fade'

export default function Testimonials() {
  const { t } = useTranslation()
  const rootRef = useRef(null)
  const [swiperInstance, setSwiperInstance] = useState(null)
  const [activeIndex, setActiveIndex] = useState(0)

  // Animate the active slide's content whenever the slide changes
  useGsap(
    (scope) => {
      const activeSlide = scope.querySelector('.swiper-slide-active')
      if (!activeSlide) return
      gsap.fromTo(
        activeSlide.querySelectorAll('[data-slide-anim]'),
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          stagger: 0.08,
          overwrite: true,
        },
      )
    },
    rootRef,
    [activeIndex],
  )

  return (
    <section id="testimonials" ref={rootRef} className="relative bg-transparent py-20 sm:py-28">
      {/* Subtle unclipped dot & color accent bridging smoothly across sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 -bottom-20 -z-10"
      >
        <div className="absolute -left-32 top-16 size-104 rounded-full bg-lime-100/25 blur-[120px]" />
        <div className="absolute -right-28 bottom-10 size-96 rounded-full bg-emerald-100/25 blur-[120px]" />
        <DotPattern
          color="rgba(15,47,36,0.045)"
          size={28}
          className="mask-[radial-gradient(ellipse_60%_50%_at_18%_45%,black_15%,transparent_75%)]"
        />
      </div>

      <Container className="relative z-10">
        <SectionHeading
          eyebrow={t('testimonials.eyebrow')}
          title={t('testimonials.title')}
          description={t('testimonials.subtitle')}
        />

        <div data-reveal data-delay="0.1" className="mt-12">
          {/* Swiper Carousel */}
          <Swiper
            modules={[Navigation, Autoplay, EffectFade, Keyboard]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            speed={600}
            loop={testimonials.length > 1}
            keyboard={{ enabled: true }}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            onSwiper={setSwiperInstance}
            onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
            className="w-full"
          >
            {testimonials.map((item) => (
              <SwiperSlide key={item.name}>
                <figure
                  data-slide
                  className="grid items-center gap-8 overflow-hidden rounded-4xl bg-paper p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12 select-none"
                >
                  {/* Left Column: Quote Content */}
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

                  {/* Right Column: Portrait Photo */}
                  <div className="lg:col-span-5">
                    <div className="relative mx-auto aspect-4/5 max-w-sm overflow-hidden rounded-4xl bg-forest lg:max-w-none shadow-md">
                      <RemoteImage
                        src={item.image}
                        alt={`Portrait of ${item.name}`}
                        className="size-full object-cover object-center"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-forest/50 via-transparent to-transparent"
                      />
                      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-forest/10 bg-white/90 p-4 backdrop-blur-md shadow-lg">
                        <p className="text-sm font-semibold text-forest">
                          {item.name}
                        </p>
                        <p className="text-xs text-forest/60">{item.role}</p>
                      </div>
                    </div>
                  </div>
                </figure>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Navigation & Controls */}
          <div className="mt-8 flex items-center justify-between">
            {/* Dots / Pill Indicators */}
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
                  aria-selected={activeIndex === i}
                  aria-label={`Show testimonial from ${item.name}`}
                  onClick={() => swiperInstance?.slideToLoop(i)}
                  className={cn(
                    'h-2.5 rounded-full transition-all duration-300 cursor-pointer',
                    activeIndex === i
                      ? 'w-10 bg-forest'
                      : 'w-2.5 bg-forest/20 hover:bg-forest/40',
                  )}
                />
              ))}
            </div>

            {/* Counter & Arrow Buttons */}
            <div className="flex items-center gap-3">
              <span className="mr-2 hidden text-sm font-medium tabular-nums text-forest/50 sm:block">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(testimonials.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => swiperInstance?.slidePrev()}
                aria-label="Previous testimonial"
                className="grid size-12 place-items-center rounded-full border border-forest/15 text-forest transition-colors hover:bg-forest hover:text-white cursor-pointer"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => swiperInstance?.slideNext()}
                aria-label="Next testimonial"
                className="grid size-12 place-items-center rounded-full bg-lime-400 text-forest transition-all hover:bg-lime-300 hover:scale-105 shadow-md cursor-pointer"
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
