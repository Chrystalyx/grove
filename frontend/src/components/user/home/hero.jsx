import React, { useRef, useState, useEffect } from 'react'
import { ShieldCheck, TrendingUp } from 'lucide-react'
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
          '0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003',
      }}
      className={cn(
        'mx-auto mt-2 sm:mt-4 h-[28rem] sm:h-[34rem] md:h-[40rem] lg:h-[44rem] w-full max-w-6xl xl:max-w-7xl rounded-[30px] border-4 border-[#6C6C6C] bg-[#222222] p-2 shadow-2xl md:p-5',
        className,
      )}
    >
      <div
        className={cn(
          'size-full overflow-hidden rounded-2xl bg-gray-100 md:rounded-2xl md:p-4 dark:bg-zinc-900',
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
      className="relative isolate overflow-hidden bg-white pt-24 sm:pt-28 md:pt-32"
    >
      {/* Background ambient lighting & faint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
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

      {/* 3D Perspective Scroll Container with wider frame and no subtitle cutoff */}
      <ContainerScroll
        className="h-[56rem] md:h-[78rem] p-2 md:p-8"
        cardClassName="border-4 sm:border-[6px] border-forest/20 bg-forest p-2 sm:p-4 md:p-5 rounded-[2.2rem] sm:rounded-[2.8rem] shadow-2xl shadow-forest/30 max-w-6xl xl:max-w-7xl"
        innerClassName="p-0 bg-transparent rounded-[1.8rem] sm:rounded-[2.4rem] border-0"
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
        {/* Visual Card with expansive horizontal layout */}
        <div className="relative size-full overflow-hidden rounded-2xl sm:rounded-3xl bg-forest">
          {/* Subtle dots & glow in the bezel */}
          <DotPattern color="rgba(255,255,255,0.18)" size={22} />
          <div className="absolute -bottom-20 left-1/4 size-80 rounded-full bg-lime-400/20 blur-3xl" />
          <div className="absolute -left-10 -top-10 size-64 rounded-full bg-emerald-400/20 blur-2xl" />

          {/* Photo frame */}
          <div className="relative size-full overflow-hidden rounded-xl sm:rounded-2xl border-[4px] sm:border-[6px] border-white bg-forest shadow-xl">
            <RemoteImage
              src={heroImage}
              alt="The Grove team collaborating"
              priority
              className="size-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-forest/40 via-transparent to-transparent"
            />
          </div>

          {/* Floating Chip 1: 250+ Projects Shipped */}
          <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-center gap-2.5 sm:gap-3 rounded-xl sm:rounded-2xl bg-white p-2.5 sm:p-3 pr-4 sm:pr-5 shadow-xl shadow-forest/25">
            <span className="grid size-9 sm:size-11 place-items-center rounded-lg sm:rounded-xl bg-lime-300 text-forest">
              <TrendingUp className="size-4 sm:size-5" />
            </span>
            <div>
              <p className="text-base sm:text-xl font-semibold leading-none text-forest">
                250+
              </p>
              <p className="mt-1 text-[10px] sm:text-xs text-forest/65">
                {t('hero.chipProjects')}
              </p>
            </div>
          </div>

          {/* Floating Chip 2: 98% Satisfaction */}
          <div className="absolute right-4 top-4 sm:right-6 sm:top-6 flex items-center gap-2.5 sm:gap-3 rounded-xl sm:rounded-2xl bg-white p-2.5 sm:p-3 pr-4 sm:pr-5 shadow-xl shadow-forest/25">
            <span className="grid size-9 sm:size-11 place-items-center rounded-xl bg-forest text-lime-400">
              <ShieldCheck className="size-4 sm:size-5" />
            </span>
            <div>
              <p className="text-base sm:text-xl font-semibold leading-none text-forest">
                98%
              </p>
              <p className="mt-1 text-[10px] sm:text-xs text-forest/65">
                {t('hero.chipSatisfaction')}
              </p>
            </div>
          </div>

          {/* Floating Chip 3: 40+ Engineers Live badge */}
          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 hidden sm:flex items-center gap-2 rounded-full bg-lime-400 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-forest shadow-lg">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-forest/60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-forest" />
            </span>
            {t('hero.chipSpecialists')}
          </div>
        </div>
      </ContainerScroll>
    </section>
  )
}

export { Hero }
