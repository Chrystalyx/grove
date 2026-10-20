import { useRef } from 'react'
import { Sparkles } from 'lucide-react'
import { unsplash } from '../landingData'
import { gsap, scrollToSection, useGsap } from '../animations'
import { Container, DotPattern, PillButton, RemoteImage } from '../shared'

const bannerImage = unsplash('photo-1518770660439-4636190af475', 1800)

export default function CtaBanner() {
  const rootRef = useRef(null)

  useGsap(
    (scope) => {
      // background photo parallax inside the banner
      gsap.fromTo(
        '[data-cta=bg]',
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )

      // slow drifting glow
      gsap.to('[data-cta=glow]', {
        x: 60,
        y: -30,
        duration: 6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      })
    },
    rootRef,
  )

  return (
    <section ref={rootRef} className="bg-white pb-20 sm:pb-28">
      <Container>
        <div
          data-reveal="scale"
          className="relative isolate overflow-hidden rounded-[2.5rem] bg-forest px-6 py-14 sm:px-14 sm:py-20"
        >
          <div className="absolute inset-0 -z-10">
            <RemoteImage
              data-cta="bg"
              src={bannerImage}
              alt=""
              className="size-full scale-125 opacity-30 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-linear-to-r from-forest via-forest/90 to-forest/40" />
            <DotPattern />
            <div
              data-cta="glow"
              className="absolute -bottom-32 right-10 size-96 rounded-full bg-lime-400/30 blur-3xl"
            />
          </div>

          <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-lime-300">
                <Sparkles className="size-3.5" />
                Let&apos;s build together
              </span>
              <h2 className="mt-6 text-3xl font-semibold leading-[1.1] tracking-tight text-balance text-white sm:text-5xl">
                Ready to Turn Your Next Big Idea Into Reality?
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                Tell us what you are building. We will reply within one business
                day with a clear plan, timeline and estimate — no strings
                attached.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <PillButton tone="lime" onClick={() => scrollToSection('contact')}>
                Start Your Project
              </PillButton>
              <PillButton tone="glass" onClick={() => scrollToSection('projects')}>
                Browse Case Studies
              </PillButton>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
