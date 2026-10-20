import { ArrowUpRight, Calendar, Clock } from 'lucide-react'
import { posts } from '../landingData'
import { Container, DotPattern, PillButton, RemoteImage, SectionHeading } from '../shared'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Blog() {
  return (
    <section
      id="blog"
      className="relative overflow-hidden bg-forest py-20 sm:py-28"
    >
      <DotPattern className="mask-[linear-gradient(to_top,black,transparent_70%)]" />

      <Container className="relative">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            tone="dark"
            eyebrow="Latest Insights"
            title="Fresh Thinking on Tech, Product & Growth"
          />
          <div data-reveal data-delay="0.1">
            <PillButton tone="glass" showIcon={false}>
              View All Articles
            </PillButton>
          </div>
        </div>

        <div data-stagger className="mt-14 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <Card
              key={post.title}
              data-stagger-item
              className="group cursor-pointer gap-0 rounded-3xl bg-white p-0 ring-0 transition-transform duration-300 hover:-translate-y-2"
            >
              <div className="relative aspect-16/10 overflow-hidden">
                <RemoteImage
                  src={post.image}
                  alt={post.title}
                  className="size-full transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute left-4 top-4 rounded-full bg-lime-400 px-3 py-1 text-xs font-semibold text-forest">
                  {post.category}
                </span>
              </div>

              <CardHeader className="gap-0 p-6">
                <div className="flex items-center gap-4 text-xs font-medium text-forest/55">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5" />
                    {post.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    {post.readTime}
                  </span>
                </div>
                <CardTitle className="mt-4 line-clamp-2 text-xl font-semibold leading-snug text-forest">
                  {post.title}
                </CardTitle>
                <CardDescription className="mt-3 line-clamp-3 leading-relaxed text-forest/60">
                  {post.excerpt}
                </CardDescription>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-forest">
                  Read article
                  <span className="grid size-8 place-items-center rounded-full bg-lime-100 transition-colors duration-300 group-hover:bg-lime-400">
                    <ArrowUpRight className="size-4" />
                  </span>
                </span>
              </CardHeader>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  )
}
