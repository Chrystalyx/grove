import { ArrowUpRight } from 'lucide-react'
import { services } from '../landingData'
import { scrollToSection } from '../animations'
import { Container, DotPattern, PillButton, SectionHeading } from '../shared'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function Services() {
  return (
    <section
      id="services"
      className="relative overflow-hidden bg-forest py-20 sm:py-28"
    >
      <DotPattern className="mask-[linear-gradient(to_bottom,black,transparent_70%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-128 rounded-full bg-lime-400/15 blur-3xl"
      />

      <Container className="relative">
        <div className="grid items-end gap-8 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            tone="dark"
            eyebrow="What We Do"
            title="Services Designed to Scale Your Business"
          />
          <div data-reveal data-delay="0.1" className="lg:pl-10">
            <p className="text-base leading-relaxed text-white/70 sm:text-lg">
              From the first prototype to global scale, our multidisciplinary
              teams cover every layer of your product — so you work with one
              accountable partner instead of five.
            </p>
            <PillButton
              tone="lime"
              className="mt-6"
              onClick={() => scrollToSection('contact')}
            >
              Talk to an Expert
            </PillButton>
          </div>
        </div>

        <div
          data-stagger
          className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {services.map(({ icon: Icon, title, text }, i) => (
            <Card
              key={title}
              data-stagger-item
              className="group relative gap-0 rounded-3xl bg-white p-0 ring-0 transition-transform duration-300 hover:-translate-y-1.5"
            >
              <span
                aria-hidden="true"
                className="absolute -right-10 -top-10 size-28 rounded-full bg-lime-200/70 transition-transform duration-500 group-hover:scale-[2.4]"
              />
              <CardHeader className="relative gap-0 p-6 pb-0">
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl bg-lime-100 text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-lime-400">
                    <Icon className="size-7" />
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-forest/30">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <CardTitle className="mt-6 text-xl font-semibold text-forest">
                  {title}
                </CardTitle>
                <CardDescription className="mt-2 leading-relaxed text-forest/60">
                  {text}
                </CardDescription>
              </CardHeader>
              <CardFooter className="relative mt-6 rounded-b-3xl border-t-0 bg-transparent p-6 pt-0">
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-forest outline-none"
                >
                  <span className="relative">
                    Learn more
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-forest transition-transform duration-300 group-hover:scale-x-100" />
                  </span>
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  )
}
