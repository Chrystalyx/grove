import { useState } from 'react'
import { ArrowUp, Send } from 'lucide-react'
import logoGrove from '@/assets/Logo_Grove.png'
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  TwitterXIcon,
} from '@/components/common/brandIcons'
import { Input } from '@/components/ui/input'
import { footerColumns } from '../landingData'
import { scrollToSection, scrollToTop } from '../animations'
import { Container, DotPattern } from '../shared'

const CURRENT_YEAR = new Date().getFullYear()

const socials = [
  { label: 'Instagram', href: 'https://instagram.com', icon: InstagramIcon },
  { label: 'X (Twitter)', href: 'https://x.com', icon: TwitterXIcon },
  { label: 'Facebook', href: 'https://facebook.com', icon: FacebookIcon },
  { label: 'TikTok', href: 'https://tiktok.com', icon: TikTokIcon },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="relative overflow-hidden bg-forest text-white">
      <DotPattern className="mask-[linear-gradient(to_bottom,black,transparent_60%)]" />

      <Container className="relative pt-16 sm:pt-20">
        {/* Newsletter */}
        <div
          data-reveal
          className="flex flex-col gap-8 rounded-4xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm sm:p-10 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="max-w-md">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Stay ahead with Grove insights
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/65 sm:text-base">
              One thoughtful email a month on product, engineering and AI. No spam, ever.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-md"
            aria-label="Newsletter subscription"
          >
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 pl-5 focus-within:border-lime-400">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setSubscribed(false)
                }}
                placeholder="Enter your email"
                className="h-10 flex-1 border-0 bg-transparent px-0 text-white placeholder:text-white/40 focus-visible:ring-0"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-lime-400 px-5 text-sm font-semibold text-forest transition-colors hover:bg-lime-300"
              >
                Subscribe
                <Send className="size-4" />
              </button>
            </div>
            <p
              role="status"
              className="mt-3 min-h-5 pl-5 text-sm text-lime-300"
            >
              {subscribed ? 'You are on the list — thank you!' : ''}
            </p>
          </form>
        </div>

        {/* Link columns */}
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-white p-1.5">
                <img src={logoGrove} alt="" className="size-full object-contain" />
              </span>
              <span className="text-2xl font-semibold tracking-tight">Grove</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              We design, build and scale future-ready software, cloud and AI
              products for ambitious teams around the world.
            </p>

            <div className="mt-6 flex items-center gap-3">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-all hover:-translate-y-0.5 hover:border-lime-400 hover:bg-lime-400 hover:text-forest"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-lime-300">
                  {column.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <a
                          href={link.href}
                          className="text-sm text-white/70 transition-colors hover:text-white"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => scrollToSection(link.id)}
                          className="text-sm text-white/70 transition-colors hover:text-white"
                        >
                          {link.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-sm text-white/55 sm:flex-row">
          <p>© {CURRENT_YEAR} Grove Technologies. All rights reserved.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-medium text-white/80 transition-colors hover:border-lime-400 hover:text-lime-300"
          >
            Back to top
            <ArrowUp className="size-4" />
          </button>
        </div>
      </Container>
    </footer>
  )
}
