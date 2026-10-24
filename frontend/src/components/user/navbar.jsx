import { useState, useRef, useEffect } from 'react'
import {
  Menu,
  X,
  ChevronDown,
  Layers,
  Palette,
  ShoppingCart,
  Kanban,
  Cloud,
  Headphones,
  ArrowUpRight,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import logoGrove from '@/assets/Logo_Grove.png'
import { cn } from '@/lib/utils'
import { gsap, ScrollTrigger, scrollToSection, useGsap } from './animations'
import { Container, PillButton } from './shared'
import LanguageSwitcher from './languageSwitcher'

// Services list matching the reference image layout
const megaMenuServices = [
  {
    title: 'Product Development',
    titleId: 'Pengembangan Produk',
    desc: 'End-to-end web & mobile systems',
    icon: Layers,
    section: 'services',
  },
  {
    title: 'UI/UX Design',
    titleId: 'Desain UI/UX',
    desc: 'Research-led user interfaces',
    icon: Palette,
    section: 'services',
  },
  {
    title: 'eCommerce Solutions',
    titleId: 'Solusi eCommerce',
    desc: 'High-conversion online stores',
    icon: ShoppingCart,
    section: 'services',
  },
  {
    title: 'Product Management',
    titleId: 'Manajemen Produk',
    desc: 'Roadmaps & sprint execution',
    icon: Kanban,
    section: 'process',
  },
  {
    title: 'Cloud & DevOps',
    titleId: 'Cloud & DevOps',
    desc: 'CI/CD, Kubernetes & monitoring',
    icon: Cloud,
    section: 'services',
  },
  {
    title: 'Technical Support',
    titleId: 'Dukungan Teknis',
    desc: '24/7 reliability & maintenance',
    icon: Headphones,
    section: 'services',
  },
]

// Industries column
const industries = [
  'Financial & Fintech',
  'Healthcare & Medical',
  'Entertainment',
  'Education & EdTech',
  'Hospitality & Travel',
  'eCommerce Solutions',
]

// Curated avatar faces for the team cluster graphic
const supportAvatars = [
  {
    top: '12%',
    left: '48%',
    src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-emerald-400',
  },
  {
    top: '25%',
    left: '20%',
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-blue-400',
  },
  {
    top: '25%',
    left: '78%',
    src: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-amber-400',
  },
  {
    top: '50%',
    left: '12%',
    src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-purple-400',
  },
  {
    top: '50%',
    left: '86%',
    src: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-rose-400',
  },
  {
    top: '75%',
    left: '22%',
    src: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-sky-400',
  },
  {
    top: '75%',
    left: '78%',
    src: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-pink-400',
  },
  {
    top: '84%',
    left: '50%',
    src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
    ring: 'ring-fuchsia-400',
  },
]

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [megaOpen, setMegaOpen] = useState(false)
  const rootRef = useRef(null)
  const menuRef = useRef(null)
  const megaTimeoutRef = useRef(null)

  const links = [
    { id: 'home', label: t('nav.home', isId ? 'Beranda' : 'Home') },
    { id: 'services', label: t('nav.services', isId ? 'Layanan' : 'Services'), hasMega: true },
    { id: 'projects', label: t('nav.projects', isId ? 'Proyek' : 'Projects') },
    { id: 'contact', label: t('nav.contact', isId ? 'Hubungi Kami' : 'Contact') },
  ]

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const hash = (window.location.hash || '').toLowerCase()
      if ((hash === '#home' || hash === '') && window.scrollY < 320) {
        setActive('home')
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const syncActiveRoute = () => {
      const hash = (window.location.hash || '').toLowerCase()
      if (hash === '#projects' || hash === '#portfolio' || hash.startsWith('#projects/') || hash.startsWith('#portfolio/')) {
        setActive('projects')
      } else if (hash === '#contact' || hash.startsWith('#contact')) {
        setActive('contact')
      } else if (hash === '#home' || hash === '') {
        if (window.scrollY < 320) {
          setActive('home')
        }
      }
    }
    syncActiveRoute()
    window.addEventListener('hashchange', syncActiveRoute)
    return () => window.removeEventListener('hashchange', syncActiveRoute)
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

      const servicesSection = document.getElementById('services')
      if (servicesSection) {
        ScrollTrigger.create({
          trigger: servicesSection,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => {
            const h = (window.location.hash || '').toLowerCase()
            if (self.isActive && (h === '#home' || h === '')) {
              setActive('services')
            }
          },
        })
      }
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
    setMegaOpen(false)

    if (id === 'projects') {
      window.location.hash = '#projects'
      window.scrollTo(0, 0)
      setActive('projects')
      return
    }

    if (id === 'contact') {
      window.location.hash = '#contact'
      window.scrollTo(0, 0)
      setActive('contact')
      return
    }

    if (id === 'home') {
      if (window.location.hash && window.location.hash !== '#home' && window.location.hash !== '') {
        window.location.hash = '#home'
        window.scrollTo(0, 0)
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      setActive('home')
      return
    }

    if (window.location.hash && window.location.hash !== '#home' && window.location.hash !== '') {
      window.location.hash = '#home'
      setTimeout(() => scrollToSection(id), 140)
      return
    }
    scrollToSection(id)
  }

  const handleMouseEnter = () => {
    clearTimeout(megaTimeoutRef.current)
    setMegaOpen(true)
  }

  const handleMouseLeave = () => {
    clearTimeout(megaTimeoutRef.current)
    megaTimeoutRef.current = setTimeout(() => {
      setMegaOpen(false)
    }, 280)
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
            className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-forest/40 cursor-pointer"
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
            {links.map(({ id, label, hasMega }) => {
              const isActive = active === id
              if (hasMega) {
                return (
                  <div
                    key={id}
                    className="relative"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <button
                      type="button"
                      onClick={() => go(id)}
                      className={cn(
                        'group flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-forest/40',
                        isActive || megaOpen
                          ? 'bg-forest text-white'
                          : 'text-forest/70 hover:bg-forest/5 hover:text-forest',
                      )}
                    >
                      <span>{label}</span>
                      <ChevronDown
                        className={cn(
                          'size-3.5 transition-transform duration-200 opacity-70 group-hover:opacity-100',
                          megaOpen && 'rotate-180',
                        )}
                      />
                    </button>
                  </div>
                )
              }

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => go(id)}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-forest/40',
                    isActive
                      ? 'bg-forest text-white'
                      : 'text-forest/70 hover:bg-forest/5 hover:text-forest',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher className="hidden sm:inline-flex" />

            <PillButton
              tone="dark"
              onClick={() => {
                setOpen(false)
                setMegaOpen(false)
                window.location.hash = '#contact'
              }}
              className="hidden h-11 sm:inline-flex"
            >
              {t('nav.contact')}
            </PillButton>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-full bg-forest text-white outline-none focus-visible:ring-2 focus-visible:ring-forest/40 lg:hidden cursor-pointer"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>

          {/* ============================================================ */}
          {/* MEGA MENU DROPDOWN (DESKTOP)                                 */}
          {/* ============================================================ */}
          <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={cn(
              'absolute left-1/2 top-full pt-2.5 w-[1140px] max-w-[94vw] -translate-x-1/2 z-50 hidden lg:block transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
              megaOpen
                ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                : 'opacity-0 -translate-y-3 scale-[0.985] pointer-events-none invisible',
            )}
          >
            <div className="overflow-hidden rounded-[2.5rem] border border-black/5 bg-white shadow-2xl shadow-forest/20 backdrop-blur-2xl">
              <div className="grid grid-cols-12 min-h-[510px]">
                {/* Left 6 Columns: Company Services */}
                <div className="col-span-6 p-9 flex flex-col justify-between border-r border-gray-100">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-gray-900 mb-7">
                      {t('nav.megaMenu.companyServices')}
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                      {megaMenuServices.map((item) => {
                        const Icon = item.icon
                        const labelText = isId ? item.titleId : item.title
                        return (
                          <button
                            key={item.title}
                            type="button"
                            onClick={() => go(item.section)}
                            className="group flex flex-col justify-center rounded-2xl border border-gray-100 bg-white p-5 text-left transition-all duration-200 hover:border-gray-200 hover:shadow-md hover:shadow-gray-100 cursor-pointer min-h-[105px]"
                          >
                            <span className="mb-3 inline-flex size-9 place-items-center text-gray-700 transition-transform duration-200 group-hover:scale-110">
                              <Icon className="size-6 stroke-[1.75]" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[15px] font-semibold text-gray-900 leading-snug">
                                {labelText}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Collaboration prompt bottom */}
                  <div className="mt-8 pt-4">
                    <p className="text-base font-bold text-gray-900">
                      {t('nav.megaMenu.dontHesitate')}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMegaOpen(false)
                        window.location.hash = '#contact'
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-black group cursor-pointer"
                    >
                      <span>{t('nav.megaMenu.contactUs')}</span>
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-gray-800" />
                    </button>
                  </div>
                </div>

                {/* Middle 2.5 Columns: Industries */}
                <div className="col-span-2 p-9 flex flex-col justify-between border-r border-gray-100">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-gray-900 mb-7">
                      {t('nav.megaMenu.industries')}
                    </h3>

                    <ul className="space-y-4">
                      {industries.map((industry) => (
                        <li key={industry}>
                          <button
                            type="button"
                            onClick={() => go('projects')}
                            className="text-[14px] font-medium text-gray-600 hover:text-gray-900 transition-colors text-left cursor-pointer"
                          >
                            {industry}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => go('projects')}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-800 hover:text-black group cursor-pointer"
                  >
                    <span>{t('nav.megaMenu.viewAllIndustries')}</span>
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>

                {/* Right 3.5 Columns: Dark Forest Team Banner */}
                <div className="col-span-4 relative bg-[#0d2a21] p-10 text-white flex flex-col items-center justify-center text-center overflow-hidden">
                  {/* Subtle Grid overlay */}
                  <div
                    className="absolute inset-0 opacity-12 pointer-events-none"
                    style={{
                      backgroundImage: `
                        linear-gradient(to right, rgba(255,255,255,0.15) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(255,255,255,0.15) 1px, transparent 1px)
                      `,
                      backgroundSize: '28px 28px',
                    }}
                  />

                  {/* Soft ambient radial blur */}
                  <div className="absolute size-64 rounded-full bg-lime-400/10 blur-3xl pointer-events-none" />

                  {/* Floating Team Avatars Cluster orbiting the center */}
                  <div className="absolute inset-0 pointer-events-none">
                    {supportAvatars.map((avatar, idx) => (
                      <div
                        key={idx}
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ top: avatar.top, left: avatar.left }}
                      >
                        <div className={cn('size-11 rounded-full overflow-hidden p-0.5 ring-2 shadow-xl', avatar.ring, 'bg-forest')}>
                          <img
                            src={avatar.src}
                            alt="Team member"
                            className="size-full object-cover rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Center Content */}
                  <div className="relative z-10 max-w-[220px] flex flex-col items-center">
                    <h4 className="text-2xl font-bold leading-snug tracking-tight text-balance text-white">
                      {t('nav.megaMenu.alwaysHere')}
                    </h4>

                    <button
                      type="button"
                      onClick={() => {
                        setMegaOpen(false)
                        window.location.hash = '#contact'
                      }}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c6ff78] px-6 py-3 text-sm font-bold text-forest transition-all hover:bg-[#b8f562] hover:scale-105 shadow-lg shadow-black/20 cursor-pointer"
                    >
                      <span>{t('nav.megaMenu.letsTalk')}</span>
                      <ArrowUpRight className="size-4 stroke-[2.2]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* MOBILE MENU                                                  */}
          {/* ============================================================ */}
          {open && (
            <div
              ref={menuRef}
              className="absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-3xl border border-forest/10 bg-white p-4 shadow-2xl shadow-forest/10 lg:hidden"
            >
              <div className="mb-3 flex items-center justify-between border-b border-forest/5 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest/50">
                  {t('nav.menu')}
                </span>
                <LanguageSwitcher />
              </div>

              <div className="flex flex-col gap-1">
                {links.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => go(id)}
                    className={cn(
                      'block w-full rounded-2xl px-4 py-3 text-left text-base font-medium transition-colors cursor-pointer',
                      active === id
                        ? 'bg-forest text-white'
                        : 'text-forest/80 hover:bg-forest/5',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <PillButton
                tone="lime"
                onClick={() => {
                  setOpen(false)
                  window.location.hash = '#contact'
                }}
                className="mt-3 w-full justify-between"
              >
                {t('nav.contact')}
              </PillButton>
            </div>
          )}
        </div>
      </Container>
    </header>
  )
}
