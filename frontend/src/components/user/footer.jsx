import { ArrowUp } from 'lucide-react'
import logoGrove from '@/assets/Logo_Grove.png'
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  TwitterXIcon,
} from '@/components/common/brandIcons'
import { footerColumns } from './landingData'
import { scrollToSection, scrollToTop } from './animations'
import { Container, DotPattern } from './shared'

const CURRENT_YEAR = new Date().getFullYear()

const socials = [
  { label: 'Instagram', href: 'https://instagram.com', icon: InstagramIcon },
  { label: 'X (Twitter)', href: 'https://x.com', icon: TwitterXIcon },
  { label: 'Facebook', href: 'https://facebook.com', icon: FacebookIcon },
  { label: 'TikTok', href: 'https://tiktok.com', icon: TikTokIcon },
]

export default function Footer() {

  return (
    <footer className="relative overflow-hidden bg-forest text-white">
      <DotPattern className="mask-[linear-gradient(to_bottom,black,transparent_60%)]" />

      <Container className="relative pt-16 sm:pt-20">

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
