import { useState, useRef, useEffect } from 'react'
import {
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Code2,
  Smartphone,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import logoGrove from '@/assets/Logo_Grove.png'
import { cn } from '@/lib/utils'
import { gsap, ScrollTrigger, scrollToSection, useGsap } from '@/components/user/animations'
import { Container, PillButton } from '@/components/user/shared'
import LanguageSelectorDropdown from '@/components/ui/languageSelectorDropdown'

// Services dropdown with 2 core pillars
const serviceDropdownItems = [
  {
    id: 'web-development',
    targetId: 'service-web',
    titleKey: 'nav.servicesDropdown.webTitle',
    descKey: 'nav.servicesDropdown.webDesc',
    defaultTitle: 'Web Development',
    defaultDesc: 'Scalable web apps, SaaS platforms & cloud architectures.',
    icon: Code2,
    badge: 'Next.js · React · Cloud Architecture',
  },
  {
    id: 'mobile-apps',
    targetId: 'service-mobile',
    titleKey: 'nav.servicesDropdown.mobileTitle',
    descKey: 'nav.servicesDropdown.mobileDesc',
    defaultTitle: 'Mobile Apps',
    defaultDesc: 'Seamless native-quality iOS & Android digital experiences.',
    icon: Smartphone,
    badge: 'iOS · Android · Native Performance',
  },
]

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const isId = i18n.language?.startsWith('id')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true)
  const rootRef = useRef(null)
  const menuRef = useRef(null)
  const dropdownTimeoutRef = useRef(null)

  const links = [
    { id: 'home', label: t('nav.home', isId ? 'Beranda' : 'Home') },
    { id: 'services', label: t('nav.services', isId ? 'Layanan' : 'Services'), hasDropdown: true },
    { id: 'projects', label: t('nav.projects', isId ? 'Proyek' : 'Projects') },
    { id: 'blog', label: t('nav.blog', isId ? 'Blog' : 'Blog') },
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
      const pathname = (window.location.pathname || '/').toLowerCase()
      if (hash === '#projects' || hash.startsWith('#projects/') || pathname === '/projects' || pathname.startsWith('/projects/')) {
        setActive('projects')
      } else if (hash === '#blog' || hash.startsWith('#blog') || pathname === '/blog' || pathname.startsWith('/blog/')) {
        setActive('blog')
      } else if (hash === '#contact' || hash.startsWith('#contact') || pathname === '/contact') {
        setActive('contact')
      } else if (
        hash === '#service' ||
        hash === '#services' ||
        hash.startsWith('#service-web') ||
        hash.startsWith('#service-mobile') ||
        hash.startsWith('#service/') ||
        hash.startsWith('#service?') ||
        hash.startsWith('#services/') ||
        hash.startsWith('#services?') ||
        pathname === '/service' ||
        pathname === '/services' ||
        pathname.startsWith('/services/') ||
        pathname.startsWith('/service/')
      ) {
        setActive('services')
      } else if (hash === '#home' || hash === '') {
        if (window.scrollY < 320) {
          setActive('home')
        }
      }
    }
    syncActiveRoute()
    window.addEventListener('hashchange', syncActiveRoute)
    window.addEventListener('popstate', syncActiveRoute)
    return () => {
      window.removeEventListener('hashchange', syncActiveRoute)
      window.removeEventListener('popstate', syncActiveRoute)
    }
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

      const servicesSection =
        document.getElementById('home-services') || document.getElementById('services')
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
    setDropdownOpen(false)

    if (id === 'projects') {
      window.location.hash = '#projects'
      window.scrollTo(0, 0)
      setActive('projects')
      return
    }

    if (id === 'blog') {
      window.location.hash = '#blog'
      window.scrollTo(0, 0)
      setActive('blog')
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

    if (id === 'service' || id === 'services' || id === 'service-web' || id === 'service-mobile') {
      window.location.hash = `#${id}`
      window.scrollTo(0, 0)
      setActive('services')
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
    clearTimeout(dropdownTimeoutRef.current)
    setDropdownOpen(true)
  }

  const handleMouseLeave = () => {
    clearTimeout(dropdownTimeoutRef.current)
    dropdownTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(false)
    }, 220)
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
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              go('home')
            }}
            className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-forest/40 cursor-pointer"
            aria-label="Grove — Home"
          >
            <img
              src={logoGrove}
              alt="Grove — Jasa Pembuatan Website & Aplikasi Mobile"
              className="size-9 object-contain"
              width={36}
              height={36}
            />
            <span className="text-lg font-semibold tracking-tight text-forest">
              Grove
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            {links.map(({ id, label, hasDropdown }) => {
              const isActive = active === id
              if (hasDropdown) {
                return (
                  <div
                    key={id}
                    className="relative"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <a
                      href={`#${id}`}
                      onClick={(e) => {
                        e.preventDefault()
                        go(id)
                      }}
                      className={cn(
                        'group flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium outline-none transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-forest/40',
                        isActive || dropdownOpen
                          ? 'bg-forest text-white shadow-sm'
                          : 'text-forest/70 hover:bg-forest/5 hover:text-forest',
                      )}
                      aria-expanded={dropdownOpen}
                      aria-haspopup="true"
                    >
                      <span>{label}</span>
                      <ChevronDown
                        className={cn(
                          'size-3.5 transition-transform duration-200 opacity-70 group-hover:opacity-100',
                          dropdownOpen && 'rotate-180',
                        )}
                      />
                    </a>

                    {/* Compact Services Dropdown */}
                    <div
                      className={cn(
                        'absolute left-1/2 top-full pt-2.5 w-[380px] -translate-x-1/2 z-50 transition-all duration-200 ease-out',
                        dropdownOpen
                          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                          : 'opacity-0 -translate-y-2 scale-[0.97] pointer-events-none invisible',
                      )}
                    >
                      <div className="overflow-hidden rounded-3xl border border-forest/10 bg-white p-2.5 shadow-2xl shadow-forest/20 backdrop-blur-xl ring-1 ring-black/5">
                        <div className="space-y-1.5">
                          {serviceDropdownItems.map((item) => {
                            const Icon = item.icon
                            return (
                              <a
                                key={item.id}
                                href={`#${item.targetId}`}
                                onClick={(e) => {
                                  e.preventDefault()
                                  go(item.targetId)
                                }}
                                className="group flex w-full items-start gap-3.5 rounded-2xl p-3 text-left transition-all duration-200 hover:bg-forest/[0.04] cursor-pointer"
                              >
                                <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl bg-forest/5 text-forest transition-all duration-200 group-hover:bg-forest group-hover:text-lime-400 group-hover:scale-105 shadow-xs">
                                  <Icon className="size-5 stroke-[1.85]" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-forest">
                                      {t(item.titleKey, item.defaultTitle)}
                                    </p>
                                    <ArrowUpRight className="size-3.5 text-forest/40 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest" />
                                  </div>
                                  <p className="mt-0.5 text-xs leading-relaxed text-forest/65 line-clamp-2">
                                    {t(item.descKey, item.defaultDesc)}
                                  </p>
                                  <span className="mt-1.5 inline-block text-[10.5px] font-medium text-forest/45">
                                    {item.badge}
                                  </span>
                                </div>
                              </a>
                            )
                          })}
                        </div>

                        {/* Bottom link to view services section */}
                        <div className="mt-1 border-t border-forest/5 px-2 pt-2 pb-0.5">
                          <a
                            href="#services"
                            onClick={(e) => {
                              e.preventDefault()
                              go('services')
                            }}
                            className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-medium text-forest/70 hover:bg-forest/5 hover:text-forest transition-colors cursor-pointer"
                          >
                            <span>{t('nav.servicesDropdown.viewAll', 'Explore Services Overview')}</span>
                            <span className="font-semibold text-forest text-[11px]">→</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              }

              return (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    go(id)
                  }}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-forest/40',
                    isActive
                      ? 'bg-forest text-white'
                      : 'text-forest/70 hover:bg-forest/5 hover:text-forest',
                  )}
                >
                  {label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSelectorDropdown className="hidden sm:inline-flex" />

            <PillButton
              tone="dark"
              onClick={() => {
                setOpen(false)
                setDropdownOpen(false)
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
                <LanguageSelectorDropdown />
              </div>

              <div className="flex flex-col gap-1">
                {links.map(({ id, label, hasDropdown }) => {
                  if (hasDropdown) {
                    return (
                      <div key={id} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setMobileServicesOpen((prev) => !prev)}
                          className={cn(
                            'flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-base font-medium transition-colors cursor-pointer',
                            active === id
                              ? 'bg-forest text-white'
                              : 'text-forest/80 hover:bg-forest/5',
                          )}
                        >
                          <span>{label}</span>
                          <ChevronDown
                            className={cn(
                              'size-4 transition-transform duration-200',
                              mobileServicesOpen && 'rotate-180',
                            )}
                          />
                        </button>

                        {mobileServicesOpen && (
                          <div className="pl-3 pr-1 py-1 space-y-1">
                            {serviceDropdownItems.map((item) => {
                              const Icon = item.icon
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => go(item.targetId)}
                                  className="flex w-full items-center gap-3 rounded-xl bg-forest/[0.03] px-3.5 py-2.5 text-left text-sm font-medium text-forest/80 hover:bg-forest/10 hover:text-forest transition-colors cursor-pointer"
                                >
                                  <Icon className="size-4 text-forest/70 shrink-0" />
                                  <span className="font-semibold text-forest text-xs flex-1">
                                    {t(item.titleKey, item.defaultTitle)}
                                  </span>
                                  <ArrowUpRight className="size-3.5 text-forest/40 shrink-0" />
                                </button>
                              )
                            })}
                            <button
                              type="button"
                              onClick={() => go('services')}
                              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-forest/75 hover:bg-forest/10 hover:text-forest transition-colors cursor-pointer"
                            >
                              <span>{t('nav.servicesDropdown.viewAll', 'Explore Services Overview')}</span>
                              <ArrowUpRight className="size-3.5 text-forest/50 shrink-0" />
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  }

                  return (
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
                  )
                })}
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
