import React from 'react'
import { useTranslation } from 'react-i18next'

/**
 * ProjectOverview - Veltro Layout
 * "About the Project": 2x2 grid featuring Challenge, Solution, Design & Development Process, and Key Features.
 */
export default function ProjectOverview({ about = {} }) {
  const { t } = useTranslation()

  const processList = Array.isArray(about.process) && about.process.length > 0
    ? about.process
    : ['Discovery & Research', 'Wireframes & Prototyping', 'Architecture & Build', 'Testing & Deployment']

  const featuresList = Array.isArray(about.features) && about.features.length > 0
    ? about.features
    : ['Smart Workflow Builder', 'Cross-Platform Integrations', 'Real-Time Telemetry & Monitoring', 'Error Handling & Alerts']

  return (
    <section className="animate-fade-in pt-4">
      <h2 className="font-user-heading mb-10 sm:mb-12 text-[2rem] font-semibold leading-[1.15] tracking-normal text-forest sm:text-4xl md:text-[2.5rem] lg:text-[2.75rem]">
        {t('projectPage.aboutTitle', 'About the Project')}
      </h2>

      {/* Row 1: Challenge & Solution */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h3 className="font-user-heading mb-5 text-2xl font-semibold leading-[1.3] tracking-normal text-forest md:text-[1.65rem]">
            {t('projectPage.challenge', 'Challenge:')}
          </h3>
          <p className="max-w-xl text-[17px] leading-[1.75] font-normal text-forest/80 md:text-[19px]">
            {about.challenge || 'The client needed an intelligent platform to modernize operations and automate complex business processes.'}
          </p>
        </div>

        <div>
          <h3 className="font-user-heading mb-5 text-2xl font-semibold leading-[1.3] tracking-normal text-forest md:text-[1.65rem]">
            {t('projectPage.solution', 'Our Solution:')}
          </h3>
          <p className="max-w-xl text-[17px] leading-[1.75] font-normal text-forest/80 md:text-[19px]">
            {about.solution || 'Grove delivered a scalable high-performance architecture with modern reactive interfaces and streamlined deployment workflows.'}
          </p>
        </div>
      </div>

      {/* Row 2: Process & Key Features */}
      <div className="mt-12 sm:mt-16 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h3 className="font-user-heading mb-5 text-2xl font-semibold leading-[1.3] tracking-normal text-forest md:text-[1.65rem]">
            {t('projectPage.process', 'Design & Development Process:')}
          </h3>
          <ul className="space-y-3.5">
            {processList.map((item) => (
              <li key={item} className="flex items-center gap-3.5 text-[17px] leading-[1.6] md:text-[19px]">
                <span className="size-2.5 rounded-full bg-lime-400 shrink-0" />
                <span className="text-forest/80 font-normal">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-user-heading mb-5 text-2xl font-semibold leading-[1.3] tracking-normal text-forest md:text-[1.65rem]">
            {t('projectPage.features', 'Key Features We Designed:')}
          </h3>
          <ul className="space-y-3.5">
            {featuresList.map((item) => (
              <li key={item} className="flex items-center gap-3.5 text-[17px] leading-[1.6] md:text-[19px]">
                <span className="size-2.5 rounded-full bg-lime-400 shrink-0" />
                <span className="text-forest/80 font-normal">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
