import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import logoGrove from '@/assets/Logo_Grove.png'
import { cn } from '@/lib/utils'
import { navLinks } from '../landingData'
import {
  gsap,
  ScrollTrigger,
  scrollToSection,
  useGsap,
} from '../animations'
import { Container, PillButton } from '../shared'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const rootRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Slide the bar in on load + scroll-spy for the active link
  useGsap(
    (scope) => {
      gsap.from(scope.querySelector('[data-nav-bar]'), {
        yPercent: -140,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        delay: 0.15,
      })

      navLinks.forEach(({ id }) => {
        const section = document.getElementById(id)
        if (!section) return
        ScrollTrigger.create({
          trigger: section,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => self.isActive && setActive(id),
        })
      })
    },
    rootRef,
  )

  useEffect(() => {
    if (open && menuRef.current) {
      gsap.fromTo(
        menuRef.current,
        { opacity: 0, y: -14 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
      )
    }
  }, [open])

  const go = (id) => {
    setOpen(false)
    scrollToSection(id)
  }

  return (
    <header
      ref={rootRef}
      className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4"
    >
      <Container>
        <div
          data-nav-bar
          className={cn(
            'relative flex h-16 items-center justify-between rounded-full border pl-4 pr-2.5 backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 sm:pl-5',
            scrolled
              ? 'border-forest/10 bg-white/90 shadow-lg shadow-forest/5'
              : 'border-white/60 bg-white/60',
          )}
        >
          <button
            type="button"
            onClick={() => go('home')}
            className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
            aria-label="Grove — back to top"
          >
            <img
              src={logoGrove}
              alt=""
              className="size-9 object-contain"
              width={36}
              height={36}
            />
            <span className="text-lg font-semibold tracking-tight text-forest">
              Grove
            </span>
          </button>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            {navLinks.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-forest/40',
                  active === id
                    ? 'bg-forest text-white'
                    : 'text-forest/70 hover:bg-forest/5 hover:text-forest',
                )}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <PillButton
              tone="dark"
              onClick={() => go('contact')}
              className="hidden h-11 sm:inline-flex"
            >
              Contact Us
            </PillButton>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-full bg-forest text-white outline-none focus-visible:ring-2 focus-visible:ring-forest/40 lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>

          {open && (
            <div
              ref={menuRef}
              className="absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-3xl border border-forest/10 bg-white p-3 shadow-2xl shadow-forest/10 lg:hidden"
            >
              {navLinks.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => go(id)}
                  className={cn(
                    'block w-full rounded-2xl px-4 py-3 text-left text-base font-medium transition-colors',
                    active === id
                      ? 'bg-forest text-white'
                      : 'text-forest/80 hover:bg-forest/5',
                  )}
                >
                  {label}
                </button>
              ))}
              <PillButton
                tone="lime"
                onClick={() => go('contact')}
                className="mt-2 w-full justify-between"
              >
                Contact Us
              </PillButton>
            </div>
          )}
        </div>
      </Container>
    </header>
  )
}
