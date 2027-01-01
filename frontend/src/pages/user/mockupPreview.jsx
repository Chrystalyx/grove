import React from 'react'
import UserLayout from '@/components/user/layouts/userLayouts'
import { PhoneMockupBasic } from '@/components/ui/IphoneMockup'
import { IphoneSwipper } from '@/components/ui/IphoneSwipper'
import { Iphone16Pro } from '@/components/ui/IphoneUI'
import { MacbookPro, MacbookSwipper } from '@/components/ui/MacbookProUI'
import { MacMockup } from '@/components/ui/MacMockup'
import { IpadMockup } from '@/components/ui/IpadMockup'
import { SafariMockup } from '@/components/ui/SafariMockup'
import { MacVideoMockup } from '@/components/ui/MacVideoMockup'

export default function MockupPreviewPage() {
  return (
    <UserLayout showFooter={false}>
      <main className="min-h-screen bg-eggwhite px-5 pt-28 pb-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl space-y-12">
          <div className="border-b border-forest/10 pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-forest/50">
              Component Preview Playground
            </p>
            <h1 className="mt-2 font-user-heading text-3xl font-bold tracking-tight text-forest sm:text-4xl">
              All Mockup Components Preview
            </h1>
            <p className="mt-2 text-sm text-forest/65 sm:text-base">
              Preview seluruh komponen mockup: <code>MacMockup</code>, <code>IphoneMockup</code>,{' '}
              <code>IpadMockup</code>, <code>IphoneSwipper</code>, <code>IphoneUI</code>,{' '}
              <code>MacbookProUI</code>, <code>SafariMockup</code>, dan{' '}
              <code>MacVideoMockup</code>.
            </p>
          </div>

          {/* 1. MacMockup */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                1. MacMockup (StudioDisplay Size Selector)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/MacMockup</code>
              </p>
            </div>
            <div className="flex justify-center overflow-x-auto rounded-2xl border border-forest/10 bg-paper/60 py-6">
              <MacMockup src="/assets/service/Dashboard.webp" />
            </div>
          </section>

          {/* 2. IphoneMockup */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                2. IphoneMockup (PhoneMockupBasic)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/IphoneMockup</code>
              </p>
            </div>
            <div className="flex justify-center rounded-2xl border border-forest/10 bg-paper/60 py-8">
              <PhoneMockupBasic />
            </div>
          </section>

          {/* 3. IpadMockup */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                3. IpadMockup (EldoraUI iPad SVG)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/IpadMockup</code>
              </p>
            </div>
            <div className="flex justify-center rounded-2xl border border-forest/10 bg-paper/60 p-6 sm:p-10">
              <IpadMockup
                src="/assets/service/Dashboard.webp"
                width="100%"
                height="auto"
                className="h-auto w-full max-w-[600px] drop-shadow-[0_20px_35px_rgba(15,47,36,0.16)]"
              />
            </div>
          </section>

          {/* 4. IphoneSwipper */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                4. IphoneSwipper (3-Phone Stacked Carousel)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/IphoneSwipper</code>
              </p>
            </div>
            <div className="flex items-end justify-center overflow-hidden rounded-2xl border border-forest/10 bg-paper/60 px-4 pt-6 pb-0">
              <IphoneSwipper />
            </div>
          </section>

          {/* 5. IphoneUI (Iphone16Pro) */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                5. IphoneUI (Iphone16Pro SVG)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/IphoneUI</code>
              </p>
            </div>
            <div className="flex justify-center rounded-2xl border border-forest/10 bg-paper/60 py-10">
              <Iphone16Pro
                src="https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80"
                width={260}
                height={520}
                className="drop-shadow-[0_20px_35px_rgba(15,47,36,0.2)]"
              />
            </div>
          </section>

          {/* 6. MacbookProUI (MacbookPro & MacbookSwipper) */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                6. MacbookProUI (MacbookPro & MacbookSwipper)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/MacbookProUI</code>
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="flex flex-col items-center justify-between rounded-2xl border border-forest/10 bg-paper/60 p-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-forest/55">
                  MacbookPro (Static SVG)
                </p>
                <MacbookPro
                  src="/assets/service/Dashboard.webp"
                  width="100%"
                  height="auto"
                  className="h-auto w-full max-w-[520px] drop-shadow-[0_20px_35px_rgba(15,47,36,0.16)]"
                />
              </div>

              <div className="flex flex-col items-center justify-between rounded-2xl border border-forest/10 bg-paper/60 p-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-forest/55">
                  MacbookSwipper (Interactive Carousel)
                </p>
                <MacbookSwipper />
              </div>
            </div>
          </section>

          {/* 7. SafariMockup */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                7. SafariMockup (Ruixen UI Safari_01)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/SafariMockup</code>
              </p>
            </div>
            <div className="flex justify-center rounded-2xl border border-forest/10 bg-paper/60 p-6 sm:p-10">
              <SafariMockup
                image="/assets/service/Dashboard.webp"
                url="grovelabs.id"
              />
            </div>
          </section>

          {/* 8. MacVideoMockup */}
          <section className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-6">
              <h2 className="font-user-heading text-xl font-bold text-forest sm:text-2xl">
                8. MacVideoMockup (MacBook Air Starlight Video)
              </h2>
              <p className="mt-1 text-sm text-forest/60">
                Path: <code>src/components/ui/MacVideoMockup</code>
              </p>
            </div>
            <div className="flex justify-center overflow-x-auto rounded-2xl border border-forest/10 bg-paper/60 p-6 sm:p-10">
              <MacVideoMockup size="lg" variant="macbook-air" color="starlight" />
            </div>
          </section>
        </div>
      </main>
    </UserLayout>
  )
}
