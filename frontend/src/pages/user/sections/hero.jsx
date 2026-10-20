import { useRef } from 'react'
import { Play, ShieldCheck, Sparkles, Star, TrendingUp } from 'lucide-react'
import { heroAvatars, heroImage } from '../landingData'
import { gsap, scrollToSection, useGsap } from '../animations'
import { Container, DotPattern, Eyebrow, PillButton, RemoteImage } from '../shared'

export default function Hero() {
  const rootRef = useRef(null)

  useGsap(
    (scope) => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

      tl.from('[data-hero=badge]', { y: 24, opacity: 0, duration: 0.7 })
        .from(
          '[data-hero=line]',
          { yPercent: 115, duration: 1.1, stagger: 0.12 },
          '-=0.4',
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
          '[data-hero=cta] > *',
          { y: 22, opacity: 0, duration: 0.7, stagger: 0.1 },
          '-=0.6',
        )
        .from('[data-hero=trust]', { y: 16, opacity: 0, duration: 0.7 }, '-=0.5')
        .from(
          '[data-hero=frame]',
          { y: 90, opacity: 0, scale: 0.96, duration: 1.3 },
          '-=0.9',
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

      // gentle floating loop for the chips (starts after the entrance)
      gsap.to('[data-hero=chip]', {
        y: -10,
        duration: 2.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 3.2,
        stagger: { each: 0.7 },
      })

      // image drifts slower than the page for depth
      gsap.fromTo(
        '[data-hero=frame-img]',
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      )

      // glow orbs parallax
      gsap.to('[data-hero=orb]', {
        yPercent: 30,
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
      className="relative overflow-hidden bg-paper pb-24 pt-32 sm:pb-28 sm:pt-40"
    >
      {/* Backdrop: soft glows + dotted grid faded toward the edges */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          data-hero="orb"
          className="absolute -left-32 top-24 size-112 rounded-full bg-lime-300/40 blur-3xl"
        />
        <div
          data-hero="orb"
          className="absolute -right-32 top-8 size-104 rounded-full bg-sky-200/60 blur-3xl"
        />
        <DotPattern
          color="rgba(15,47,36,0.14)"
          size={28}
          className="mask-[radial-gradient(ellipse_70%_55%_at_50%_30%,black,transparent)]"
        />
      </div>

      <Container className="relative">
        <div className="mx-auto max-w-4xl text-center">
          <div data-hero="badge" className="flex justify-center">
            <Eyebrow>
              <Sparkles className="size-3.5 text-forest" />
              Software · Cloud · AI Studio
            </Eyebrow>
          </div>

          <h1 className="mt-7 text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-forest sm:text-6xl lg:text-7xl">
            <span className="block overflow-hidden pb-1">
              <span data-hero="line" className="block">
                Building Future-Ready
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span data-hero="line" className="block">
                Tech{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">Solutions</span>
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
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-forest/65 sm:text-lg"
          >
            Grove designs, builds and scales software, cloud and AI products
            that help ambitious companies move faster, stay secure and win
            their market.
          </p>

          <div
            data-hero="cta"
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <PillButton tone="dark" onClick={() => scrollToSection('contact')}>
              Start a Project
            </PillButton>
            <PillButton
              tone="outline"
              icon={Play}
              onClick={() => scrollToSection('projects')}
            >
              View Our Work
            </PillButton>
          </div>

          <div
            data-hero="trust"
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
          >
            <div className="flex -space-x-3">
              {heroAvatars.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full border-2 border-paper object-cover"
                  style={{ zIndex: heroAvatars.length - i }}
                />
              ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
                <span className="ml-1.5 text-sm font-semibold text-forest">
                  4.9/5
                </span>
              </div>
              <p className="text-sm text-forest/60">
                Trusted by 200+ teams worldwide
              </p>
            </div>
          </div>
        </div>

        {/* Hero visual: photo overlapping a green dotted pattern block */}
        <div className="relative mx-auto mt-16 max-w-6xl sm:mt-20">
          <div
            aria-hidden="true"
            className="absolute -inset-x-3 -bottom-10 top-14 overflow-hidden rounded-[2.5rem] bg-forest sm:-inset-x-8"
          >
            <DotPattern />
            <div className="absolute -bottom-24 left-1/4 size-80 rounded-full bg-lime-400/25 blur-3xl" />
          </div>

          <div
            data-hero="frame"
            className="relative aspect-4/3 overflow-hidden rounded-4xl border-[6px] border-white bg-forest shadow-2xl shadow-forest/25 sm:aspect-2/1"
          >
            <RemoteImage
              data-hero="frame-img"
              src={heroImage}
              alt="The Grove team collaborating around a laptop"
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
              <p className="mt-1 text-xs text-forest/60">Projects delivered</p>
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
                99.9%
              </p>
              <p className="mt-1 text-xs text-forest/60">Uptime SLA</p>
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
            Now booking Q4 projects
          </div>
        </div>
      </Container>
    </section>
  )
}
