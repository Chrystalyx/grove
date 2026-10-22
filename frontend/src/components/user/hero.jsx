import { useRef } from 'react'
import { ShieldCheck, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { heroImage } from './landingData'
import { gsap, useGsap } from './animations'
import { Container, DotPattern, RemoteImage } from './shared'

export default function Hero() {
  const { t } = useTranslation()
  const rootRef = useRef(null)

  useGsap(
    (scope) => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

      tl.from(
        '[data-hero=line]',
        { yPercent: 115, duration: 1.1, stagger: 0.12 },
      )
        .from(
          '[data-hero=mark]',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.8,
            ease: 'power3.inOut',
          },
          '-=0.55',
        )
        .from('[data-hero=sub]', { y: 28, opacity: 0, duration: 0.8 }, '-=0.6')
        .from(
          '[data-hero=frame]',
          { y: 90, opacity: 0, scale: 0.96, duration: 1.3 },
          '-=0.7',
        )
        .from(
          '[data-hero=chip]',
          {
            scale: 0.5,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: 'back.out(1.8)',
          },
          '-=0.6',
        )

      // gentle floating loop for the chips
      gsap.to('[data-hero=chip]', {
        y: -10,
        duration: 2.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      })

      // subtle hero image zoom on scroll
      gsap.to('[data-hero=frame-img]', {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    },
    rootRef,
  )

  return (
    <section
      id="home"
      ref={rootRef}
      className="relative isolate overflow-hidden bg-white pt-24 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24"
    >
      {/* Background: soft, understated light shadow and faint dotted/line texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft, gentle ambient light shadow on the left side */}
        <div
          data-parallax="0.1"
          className="absolute -left-24 top-16 size-120 rounded-full bg-linear-to-br from-emerald-100/35 via-lime-100/20 to-transparent blur-3xl"
        />

        {/* Faint, barely-there hairline grid */}
        <div
          className="absolute inset-0 opacity-15 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_35%,black_25%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_75%_55%_at_50%_35%,black_25%,transparent_80%)]"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(15,47,36,0.06) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(15,47,36,0.06) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Whisper-soft dotted pattern */}
        <DotPattern
          color="rgba(15,47,36,0.08)"
          size={26}
          className="[mask-image:radial-gradient(ellipse_75%_55%_at_50%_35%,black_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_75%_55%_at_50%_35%,black_30%,transparent_80%)]"
        />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mt-7 text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-forest sm:text-6xl lg:text-7xl">
            <span className="block overflow-hidden pb-1">
              <span data-hero="line" className="block">
                {t('hero.titleLine1')}
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span data-hero="line" className="block">
                {t('hero.titleLine2').split(' ')[0]}{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">
                    {t('hero.titleLine2').split(' ').slice(1).join(' ') || t('hero.titleLine2')}
                  </span>
                  <span
                    data-hero="mark"
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-lime-400 sm:bottom-2 sm:h-5"
                  />
                </span>
              </span>
            </span>
          </h1>

          <p
            data-hero="sub"
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-forest/65 sm:mt-6 sm:text-lg"
          >
            {t('hero.subtitle')}
          </p>
        </div>

        {/* Hero visual: photo overlapping a green dotted pattern block */}
        <div className="relative mx-auto mt-10 max-w-6xl sm:mt-12">
          <div
            aria-hidden="true"
            className="absolute -inset-x-3 -bottom-8 -top-6 overflow-hidden rounded-[2.5rem] bg-forest shadow-2xl shadow-forest/20 sm:-inset-x-8 sm:-bottom-10 sm:-top-8"
          >
            <DotPattern color="rgba(255,255,255,0.22)" size={22} />
            <div className="absolute -bottom-24 left-1/4 size-80 rounded-full bg-lime-400/25 blur-3xl" />
            <div className="absolute -left-12 -top-12 size-60 rounded-full bg-emerald-400/20 blur-2xl" />
          </div>

          <div
            data-hero="frame"
            className="relative aspect-4/3 overflow-hidden rounded-4xl border-[6px] border-white bg-forest shadow-2xl shadow-forest/25 sm:aspect-2/1"
          >
            <RemoteImage
              data-hero="frame-img"
              src={heroImage}
              alt="The Grove team collaborating"
              priority
              className="size-full scale-110"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-forest/35 via-transparent to-transparent"
            />
          </div>

          <div
            data-hero="chip"
            className="absolute -left-2 bottom-8 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-xl shadow-forest/15 sm:-left-8 sm:bottom-12"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-lime-300 text-forest">
              <TrendingUp className="size-5" />
            </span>
            <div>
              <p className="text-xl font-semibold leading-none text-forest">
                250+
              </p>
              <p className="mt-1 text-xs text-forest/60">
                {t('hero.chipProjects')}
              </p>
            </div>
          </div>

          <div
            data-hero="chip"
            className="absolute -right-2 top-6 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-xl shadow-forest/15 sm:-right-8 sm:top-10"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-forest text-lime-400">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-xl font-semibold leading-none text-forest">
                98%
              </p>
              <p className="mt-1 text-xs text-forest/60">
                {t('hero.chipSatisfaction')}
              </p>
            </div>
          </div>

          <div
            data-hero="chip"
            className="absolute bottom-6 right-4 hidden items-center gap-2 rounded-full bg-lime-400 px-4 py-2 text-sm font-semibold text-forest shadow-lg sm:flex"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-forest/60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-forest" />
            </span>
            {t('hero.chipSpecialists')}
          </div>
        </div>
      </Container>
    </section>
  )
}
