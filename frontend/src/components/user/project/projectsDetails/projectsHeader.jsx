import React from 'react'
import { useTranslation } from 'react-i18next'
import { scrollToSection } from '@/components/user/animations'

function goHome(sectionId) {
  window.location.hash = '#home'
  if (sectionId) setTimeout(() => scrollToSection(sectionId), 350)
}

/** Veltro-styled Breadcrumb Connector */
function VeltroDivider() {
  return (
    <div className="relative mt-0.5 h-0.5 w-6 bg-forest/20 shrink-0">
      <div className="absolute -top-0.5 -right-0.5 h-0 w-0 -rotate-90 border-x-[3px] border-t-[5px] border-x-transparent border-t-forest/60" />
      <div className="absolute -top-0.5 -left-0.5 h-0 w-0 rotate-90 border-x-[3px] border-t-[5px] border-x-transparent border-t-forest/60" />
    </div>
  )
}

/**
 * ProjectHeader - Inspired by Veltro Portfolio Details
 * Features precise breadcrumb with technical markers, large editorial typography,
 * and vertical accent badge on the lead description.
 */
export default function ProjectHeader({ title, description }) {
  const { t } = useTranslation()

  return (
    <header className="animate-fade-in">
      {/* Veltro Breadcrumb */}
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium text-forest/70">
          <li className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => goHome()}
              className="cursor-pointer transition-colors hover:text-forest"
            >
              {t('projectPage.home', 'Home')}
            </button>
          </li>
          <li className="flex items-center gap-3 sm:gap-5">
            <VeltroDivider />
            <button
              type="button"
              onClick={() => {
                window.location.hash = '#projects'
                window.scrollTo(0, 0)
              }}
              className="cursor-pointer transition-colors hover:text-forest"
            >
              {t('projectPage.projects', 'Portfolio')}
            </button>
          </li>
          <li className="flex items-center gap-3 sm:gap-5">
            <VeltroDivider />
            <span aria-current="page" className="font-semibold text-forest truncate max-w-[200px] sm:max-w-none">
              {title || t('projectPage.project', 'Portfolio Details')}
            </span>
          </li>
        </ol>
      </nav>

      {/* Main Headline */}
      <h1 className="mt-6 text-3xl font-bold leading-[1.12] tracking-tight text-forest sm:text-4xl md:mt-10 md:text-5xl lg:text-6xl">
        {title || t('projectPage.title', 'Explore Our Work Across Industries and Mediums')}
      </h1>

      {/* Lead description with vertical accent indicator */}
      <div className="mt-5 flex items-start gap-4 sm:items-center sm:gap-5 md:mt-6 md:pl-6">
        <div className="relative flex h-10 w-1 shrink-0 rounded-full bg-lime-400">
          <div className="absolute -top-1.5 -left-[1px] h-0 w-0 rotate-180 border-x-[3px] border-t-[5px] border-x-transparent border-t-forest" />
          <div className="absolute -bottom-1.5 -left-[1px] h-0 w-0 border-x-[3px] border-t-[5px] border-x-transparent border-t-forest" />
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-forest/75 md:text-lg">
          {description || t('projectPage.subtitle', 'Where imagination meets execution, and concepts turn into powerful experiences.')}
        </p>
      </div>
    </header>
  )
}
