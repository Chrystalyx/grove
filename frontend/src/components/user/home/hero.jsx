import React, { useRef, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useScroll, useTransform, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { heroImage } from '@/components/user/landingData'
import { DotPattern, RemoteImage } from '@/components/user/shared'
import useApi from '@/hooks/useApi'
import { websiteContentService } from '@/services/index'

/* -------------------------------------------------------------------------- */
/*             3D Tilt Scroll Animation Components (Aceternity UI)            */
/* -------------------------------------------------------------------------- */

export const ContainerScroll = ({
  titleComponent,
  children,
  className,
  cardClassName,
  innerClassName,
}) => {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
  })
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => {
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  const scaleDimensions = () => {
    return isMobile ? [0.75, 0.95] : [1.04, 1]
  }

  const rotate = useTransform(scrollYProgress, [0, 1], [20, 0])
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions())
  const translate = useTransform(scrollYProgress, [0, 1], [0, -100])

  return (
    <div
      className={cn(
        'relative flex h-[56rem] items-center justify-center p-2 sm:p-4 md:h-[76rem] md:p-8',
        className,
      )}
      ref={containerRef}
    >
      <div
        className="relative w-full py-6 sm:py-8 md:py-16"
        style={{
          perspective: '1000px',
        }}
      >
        <Header translate={translate} titleComponent={titleComponent} />
        <Card
          rotate={rotate}
          translate={translate}
          scale={scale}
          className={cardClassName}
          innerClassName={innerClassName}
        >
          {children}
        </Card>
      </div>
    </div>
  )
}

export const Header = ({ translate, titleComponent }) => {
  return (
    <motion.div
      style={{
        translateY: translate,
      }}
      className="mx-auto max-w-5xl text-center pb-6 sm:pb-10"
    >
      {titleComponent}
    </motion.div>
  )
}

export const Card = ({
  rotate,
  scale,
  translate,
  children,
  className,
  innerClassName,
}) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          '0 24px 70px -15px rgba(15, 47, 36, 0.22), 0 0 1px 1px rgba(15, 47, 36, 0.08)',
      }}
      className={cn(
        'relative mx-auto mt-2 sm:mt-4 h-[28rem] sm:h-[34rem] md:h-[40rem] lg:h-[44rem] w-full max-w-6xl xl:max-w-7xl rounded-[1.8rem] sm:rounded-[2.4rem] border border-forest/15 bg-white/70 p-2 sm:p-3 backdrop-blur-md shadow-2xl',
        className,
      )}
    >
      {/* Ambient Backlight Glow behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 sm:-inset-5 -z-10 rounded-[2.2rem] sm:rounded-[2.8rem] bg-linear-to-r from-emerald-500/20 via-lime-400/25 to-teal-500/20 blur-2xl opacity-75"
      />
      <div
        className={cn(
          'size-full overflow-hidden rounded-[1.4rem] sm:rounded-[2rem] bg-zinc-950',
          innerClassName,
        )}
      >
        {children}
      </div>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/*                            Main Hero Component                             */
/* -------------------------------------------------------------------------- */

export default function Hero() {
  const { t } = useTranslation()
  const { data: cmsData } = useApi(
    () => websiteContentService.getContent({ section: 'content-hero' }),
    { deps: [] }
  )
  const heroCms =
    cmsData?.data?.sections?.['content-hero'] ||
    cmsData?.sections?.['content-hero'] ||
    {}

  return (
    <section
      id="home"
      className="relative bg-transparent pt-24 sm:pt-28 md:pt-32"
    >
      {/* Background ambient lighting & faint radial-masked grid (fades smoothly to 0% before bottom edge) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-24 top-16 size-120 rounded-full bg-linear-to-br from-emerald-100/35 via-lime-100/20 to-transparent blur-3xl" />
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
        <DotPattern
          color="rgba(15,47,36,0.08)"
          size={26}
          className="[mask-image:radial-gradient(ellipse_75%_55%_at_50%_35%,black_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_75%_55%_at_50%_35%,black_30%,transparent_80%)]"
        />
      </div>

      {/* 3D Perspective Scroll Container with Studio Viewport Frame */}
      <ContainerScroll
        className="h-[56rem] md:h-[78rem] p-2 md:p-8"
        cardClassName="border border-forest/15 bg-white/70 p-2 sm:p-3 backdrop-blur-md rounded-[1.8rem] sm:rounded-[2.4rem] shadow-2xl max-w-6xl xl:max-w-7xl"
        innerClassName="p-0 bg-transparent rounded-[1.4rem] sm:rounded-[2rem] border-0"
        titleComponent={
          <div className="mx-auto max-w-4xl px-4 text-center">
            <h1 className="text-3xl font-semibold leading-[1.08] tracking-tight text-forest sm:text-5xl lg:text-6xl">
              {heroCms.headline?.value ? (
                <span className="block">{heroCms.headline.value}</span>
              ) : (
                <span className="block">{t('hero.titleLine1')}</span>
              )}
              <span className="mt-1 block sm:mt-2">
                {t('hero.titleLine2').split(' ')[0]}{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">
                    {t('hero.titleLine2').split(' ').slice(1).join(' ') ||
                      t('hero.titleLine2')}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-lime-400 sm:bottom-2 sm:h-5"
                  />
                </span>
              </span>
            </h1>

            <p className="mx-auto mt-4 sm:mt-5 max-w-2xl text-sm leading-relaxed text-forest/70 sm:text-base md:text-lg">
              {heroCms.subtext?.value || t('hero.subtitle')}
            </p>
          </div>
        }
      >
        {/* Studio Viewport Card */}
        <div className="relative flex size-full flex-col overflow-hidden rounded-[1.4rem] sm:rounded-[2rem] bg-zinc-950 border border-zinc-800/80 shadow-2xl">
          {/* Subtle Ambient Backlight Glow inside container corners */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-emerald-500/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-lime-400/10 blur-3xl"
          />

          {/* Minimalist Studio Top Bar (macOS / Linear inspired) */}
          <div className="relative z-10 flex h-10 sm:h-12 w-full shrink-0 items-center justify-between border-b border-white/10 bg-zinc-900/90 px-3.5 sm:px-5 backdrop-blur-md">
            {/* Left: Window Controls (Subtle soft dots) */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="size-2.5 sm:size-3 rounded-full bg-[#FF5F56]/85 ring-1 ring-white/10" />
              <span className="size-2.5 sm:size-3 rounded-full bg-[#FFBD2E]/85 ring-1 ring-white/10" />
              <span className="size-2.5 sm:size-3 rounded-full bg-[#27C93F]/85 ring-1 ring-white/10" />
            </div>

            {/* Center: Clean URL Pill */}
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 sm:px-4 py-1 text-[11px] sm:text-xs font-medium text-zinc-300">
              <span className="size-1.5 rounded-full bg-lime-400 animate-pulse" />
              <span className="font-user-body text-zinc-200">grovelabs.id</span>
            </div>

            {/* Right: Spacer to balance window controls */}
            <div className="w-10 sm:w-14" aria-hidden="true" />
          </div>

          {/* Clean Unobstructed Photo Viewport */}
          <div className="relative flex-1 w-full overflow-hidden bg-zinc-950">
            <RemoteImage
              src={heroCms.hero_image?.value || heroImage}
              alt="The Grove team collaborating"
              priority
              className="size-full object-cover object-center"
            />
          </div>
        </div>
      </ContainerScroll>
    </section>
  )
}

export { Hero }
