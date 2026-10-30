import React, { useMemo } from 'react'
import { MessageCircle } from 'lucide-react'
import useApi from '@/hooks/useApi'
import { websiteContentService } from '@/services/index'
import { useTranslation } from 'react-i18next'
import { faqs, heroAvatars } from '@/components/user/landingData'

import { Container, DotPattern, PillButton, SectionHeading } from '@/components/user/shared'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export default function Faq() {
  const { t } = useTranslation()
  const { data: cmsData } = useApi(
    () => websiteContentService.getContent({ section: 'content-faq' }),
    { deps: [] }
  )
  const faqCms =
    cmsData?.data?.sections?.['content-faq'] ||
    cmsData?.sections?.['content-faq'] ||
    {}

  const dynamicFaqs = useMemo(() => {
    const list = []
    if (faqCms.q1?.value && faqCms.a1?.value) {
      list.push({ q: faqCms.q1.value, a: faqCms.a1.value })
    }
    if (faqCms.q2?.value && faqCms.a2?.value) {
      list.push({ q: faqCms.q2.value, a: faqCms.a2.value })
    }
    return list.length > 0 ? list : faqs
  }, [faqCms])

  return (
    <section id="faq" className="bg-white py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={t('faq.eyebrow')}
              title={t('faq.title')}
              description={t('faq.subtitle')}
            />

            <div
              data-reveal
              data-delay="0.1"
              className="relative mt-10 overflow-hidden rounded-4xl bg-forest p-7 sm:p-8"
            >
              <DotPattern size={22} />
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-10 size-40 rounded-full bg-lime-400/30 blur-2xl"
              />
              <div className="relative">
                <div className="flex -space-x-3">
                  {heroAvatars.slice(0, 3).map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      width={44}
                      height={44}
                      className="size-11 rounded-full border-2 border-forest object-cover"
                    />
                  ))}
                  <span className="grid size-11 place-items-center rounded-full border-2 border-forest bg-lime-400 text-forest">
                    <MessageCircle className="size-5" />
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">
                  Still have questions?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  Book a free 30-minute call with one of our senior consultants.
                </p>
                <PillButton
                  tone="lime"
                  className="mt-6"
                  onClick={() => { window.location.hash = '#contact' }}
                >
                  Talk to an Expert
                </PillButton>
              </div>
            </div>
          </div>

          <div data-reveal="right" className="lg:col-span-7">
            <Accordion defaultValue={['faq-0']} className="gap-3">
              {dynamicFaqs.map(({ q, a }, i) => (
                <AccordionItem
                  key={q}
                  value={`faq-${i}`}
                  className="rounded-2xl border border-forest/10 bg-paper px-5 transition-all duration-300 data-open:border-lime-400 data-open:bg-white data-open:shadow-lg data-open:shadow-forest/5 sm:px-7"
                >
                  <AccordionTrigger className="items-center gap-4 py-5 text-base font-semibold text-forest hover:no-underline sm:text-lg">
                    <span className="flex items-center gap-4">
                      <span className="hidden text-sm font-semibold tabular-nums text-forest/30 sm:block">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {q}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 pr-8 text-base leading-relaxed text-forest/65 sm:pl-10">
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
