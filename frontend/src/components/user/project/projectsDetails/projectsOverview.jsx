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
      <h2 className="mb-8 sm:mb-11 text-3xl font-bold tracking-tight text-forest md:text-4xl lg:text-[2.6rem]">
        {t('projectPage.aboutTitle', 'About the Project')}
      </h2>

      {/* Row 1: Challenge & Solution */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h3 className="mb-4 text-xl font-bold text-forest md:text-2xl">
            {t('projectPage.challenge', 'Challenge:')}
          </h3>
          <p className="max-w-xl text-base leading-[1.7] text-forest/75 md:text-lg">
            {about.challenge || 'The client needed an intelligent platform to modernize operations and automate complex business processes.'}
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-xl font-bold text-forest md:text-2xl">
            {t('projectPage.solution', 'Our Solution:')}
          </h3>
          <p className="max-w-xl text-base leading-[1.7] text-forest/75 md:text-lg">
            {about.solution || 'Grove delivered a scalable high-performance architecture with modern reactive interfaces and streamlined deployment workflows.'}
          </p>
        </div>
      </div>

      {/* Row 2: Process & Key Features */}
      <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-8 text-base lg:grid-cols-2 lg:gap-14 md:text-lg">
        <div>
          <h3 className="mb-4 text-xl font-bold text-forest md:text-2xl">
            {t('projectPage.process', 'Design & Development Process:')}
          </h3>
          <ul className="space-y-3">
            {processList.map((item) => (
              <li key={item} className="flex items-center gap-3.5">
                <span className="size-2 rounded-full bg-lime-400 shrink-0" />
                <span className="text-forest/80 font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xl font-bold text-forest md:text-2xl">
            {t('projectPage.features', 'Key Features We Designed:')}
          </h3>
          <ul className="space-y-3">
            {featuresList.map((item) => (
              <li key={item} className="flex items-center gap-3.5">
                <span className="size-2 rounded-full bg-forest shrink-0" />
                <span className="text-forest/80 font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
