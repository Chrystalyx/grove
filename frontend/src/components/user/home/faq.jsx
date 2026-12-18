import React, { useMemo } from 'react'
import useApi from '@/hooks/useApi'
import { websiteContentService } from '@/services/index'
import { useTranslation } from 'react-i18next'
import { faqs } from '@/components/user/landingData'

import { Container, SectionHeading } from '@/components/user/shared'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export default function Faq() {
  const { t, i18n } = useTranslation()
  const isEn = (i18n.language || 'id').toLowerCase().startsWith('en')
  const { data: cmsData } = useApi(
    () => websiteContentService.getContent({ section: 'content-faq' }),
    { deps: [] }
  )

  const dynamicFaqs = useMemo(() => {
    const sections = cmsData?.data?.sections || cmsData?.sections || {}
    const faqSection = sections['content-faq'] || {}
    const rawVal = faqSection['faq_items']?.value

    if (rawVal) {
      try {
        const parsed = JSON.parse(rawVal)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => {
            const localized = isEn ? item.translations?.en : item.translations?.id
            return {
              ...item,
              q: localized?.q || item.q,
              a: localized?.a || item.a,
            }
          })
        }
      } catch {
        // Ignored
      }
    }

    // Legacy fallback format (q1, a1)
    const list = []
    if (faqSection.q1?.value && faqSection.a1?.value) {
      list.push({ q: faqSection.q1.value, a: faqSection.a1.value })
    }
    if (faqSection.q2?.value && faqSection.a2?.value) {
      list.push({ q: faqSection.q2.value, a: faqSection.a2.value })
    }
    if (list.length > 0) return list

    // Default base fallback
    return faqs
  }, [cmsData, isEn])

  return (
    <section id="faq" className="relative bg-transparent py-20 sm:py-28">
      {/* Soft unclipped splash easing into the footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-16 bottom-0 -z-10"
      >
        <div className="absolute -left-24 top-12 size-96 rounded-full bg-emerald-100/25 blur-[120px]" />
      </div>

      <Container className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5 lg:sticky lg:top-32 h-fit">
            <SectionHeading
              eyebrow={t('faq.eyebrow')}
              title={t('faq.title')}
              description={t('faq.subtitle')}
            />
          </div>

          <div data-reveal="right" className="lg:col-span-7">
            <Accordion defaultValue={['faq-0']} className="gap-3">
              {dynamicFaqs.map(({ q, a }, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="rounded-2xl border border-forest/10 bg-paper px-5 transition-all duration-300 data-open:border-lime-400 data-open:bg-white data-open:shadow-lg data-open:shadow-forest/5 sm:px-7"
                >
                  <AccordionTrigger className="items-center gap-4 py-5 text-base font-semibold text-forest hover:no-underline sm:text-lg">
                    {q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-forest/75 sm:text-base">
                    {a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </Container>
    </section>
  )
}
