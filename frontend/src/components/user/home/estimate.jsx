import { useState } from 'react'
import { Sparkles, CheckCircle2, Cpu, Terminal, Layers, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Container, SectionHeading } from '@/components/user/shared'
import PromptBox from '@/components/ui/promptBox'

// Curated tech stack mentions for the prompt box
const MENTIONS = [
  { id: 'react', label: 'React', sublabel: 'Web frontend framework', avatar: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=64&q=80' },
  { id: 'nextjs', label: 'Next.js', sublabel: 'SSR & Fullstack React', avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=64&q=80' },
  { id: 'nodejs', label: 'Node.js', sublabel: 'Fast backend runtime', avatar: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=64&q=80' },
  { id: 'flutter', label: 'Flutter', sublabel: 'Cross-platform mobile apps', avatar: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=64&q=80' },
  { id: 'aws', label: 'AWS', sublabel: 'Cloud infrastructure & DevOps', avatar: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=64&q=80' },
  { id: 'ai', label: 'OpenAI/LLM', sublabel: 'AI copilots & smart agents', avatar: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=64&q=80' },
]

// Scope commands
const COMMANDS = [
  {
    id: 'mvp',
    label: 'mvp',
    hint: 'Sprint 4-6 weeks to launch initial product',
    icon: <Sparkles className="size-4 text-emerald-600" />,
  },
  {
    id: 'fullstack',
    label: 'fullstack',
    hint: 'End-to-end design, backend & responsive frontend',
    icon: <Layers className="size-4 text-blue-600" />,
  },
  {
    id: 'cloud',
    label: 'cloud-devops',
    hint: 'Kubernetes, CI/CD pipelines & zero-downtime infra',
    icon: <Cpu className="size-4 text-amber-600" />,
  },
  {
    id: 'audit',
    label: 'code-audit',
    hint: 'Security scan & architecture review',
    icon: <Terminal className="size-4 text-purple-600" />,
  },
]

export default function Estimate() {
  const { t } = useTranslation()
  const [submittedBrief, setSubmittedBrief] = useState(null)

  const handleSubmit = (value) => {
    setSubmittedBrief(value)
  }

  return (
    <section id="estimate" className="relative overflow-hidden bg-white py-20 sm:py-28 border-t border-forest/5">
      {/* Soft Ambient decorative backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute right-0 top-1/4 size-96 rounded-full bg-lime-100/35 blur-3xl" />
        <div className="absolute -left-20 bottom-10 size-96 rounded-full bg-emerald-100/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <SectionHeading
            eyebrow={t('estimate.eyebrow')}
            title={t('estimate.title')}
            description={t('estimate.subtitle')}
            align="center"
          />
        </div>

        {/* Interactive Prompt Box Area */}
        <div className="mx-auto mt-12 max-w-2xl">
          {submittedBrief ? (
            <div
              data-reveal
              className="rounded-3xl border border-emerald-500/20 bg-emerald-500/[0.04] p-8 text-center backdrop-blur-xl shadow-lg shadow-forest/5"
            >
              <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
                <CheckCircle2 className="size-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-forest">
                {t('estimate.submittedTitle')}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-forest/70">
                {t('estimate.submittedDesc')}
              </p>
              <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-forest/10 bg-white p-4 text-left font-mono text-xs text-forest/80">
                <span className="block font-sans text-[11px] font-bold uppercase tracking-wider text-forest/40 mb-1">
                  Brief Details:
                </span>
                {submittedBrief}
              </div>
              <button
                type="button"
                onClick={() => setSubmittedBrief(null)}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-forest/15 px-5 py-2 text-xs font-semibold text-forest hover:bg-forest/5 transition-colors cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                <span>{t('estimate.reset')}</span>
              </button>
            </div>
          ) : (
            <div data-reveal data-delay="0.1" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <span className="font-semibold text-forest/70">
                  {t('estimate.badgeTech')}
                </span>
                <span className="text-forest/40">
                  Press <kbd className="rounded border border-forest/15 bg-forest/5 px-1 font-mono text-[10px]">⌘</kbd> + <kbd className="rounded border border-forest/15 bg-forest/5 px-1 font-mono text-[10px]">↵</kbd> to submit
                </span>
              </div>

              <PromptBox
                mentions={MENTIONS}
                commands={COMMANDS}
                maxLength={450}
                defaultValue="We need a modern web app with @react and @nodejs, targeting an /mvp timeline."
                placeholder={t('estimate.placeholder')}
                submitLabel={t('estimate.submitLabel')}
                onSubmit={handleSubmit}
              />

              {/* Quick suggestion tags */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-forest/60">
                <span className="text-forest/40 font-medium mr-1">Quick Tags:</span>
                {['@react', '@nextjs', '@aws', '/mvp', '/fullstack'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-forest/10 bg-forest/[0.03] px-2.5 py-0.5 text-[11px] font-mono font-medium text-forest/75"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}
