import React from 'react'
import { useTranslation } from 'react-i18next'
import { BackButton } from '@/components/user/blog/blogDetails/backButton'

/**
 * ProjectHeader - Inspired by Veltro Portfolio Details
 * Features BackButton, large editorial typography,
 * and vertical accent badge on the lead description.
 */
export default function ProjectHeader({ title, description, onBack }) {
  const { t } = useTranslation()

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      window.location.hash = '#projects'
      window.scrollTo(0, 0)
    }
  }

  return (
    <header className="animate-fade-in">
      {/* Back Button */}
      <div className="w-fit">
        <BackButton onClick={handleBack} />
      </div>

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
