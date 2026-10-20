import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

const NO_MOTION_QUERY = '(prefers-reduced-motion: no-preference)'

/**
 * Runs `setup(scopeElement)` inside a gsap.matchMedia context so that:
 *  - every tween / ScrollTrigger created is automatically reverted on unmount
 *    (safe with React StrictMode double-invoking effects)
 *  - nothing animates for users who prefer reduced motion (content stays visible)
 *  - string selectors inside `setup` are scoped to `scopeRef.current`
 */
export function useGsap(setup, scopeRef, deps = []) {
  useLayoutEffect(() => {
    const scope = scopeRef.current
    if (!scope) return undefined

    const mm = gsap.matchMedia()
    mm.add(NO_MOTION_QUERY, () => setup(scope), scope)
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * Declarative scroll reveals driven by data attributes, so section markup stays clean:
 *
 *   data-reveal="up|left|right|scale"  fade + slide a single element in (data-delay="0.2")
 *   data-stagger                       parent; children with [data-stagger-item] reveal one by one
 *   data-count="250" data-suffix="+"   count-up number
 *   data-parallax="6"                  subtle scrubbed vertical parallax (percent)
 */
export function useLandingReveals(rootRef) {
  useGsap((scope) => {
    gsap.utils.toArray('[data-reveal]', scope).forEach((el) => {
      const direction = el.dataset.reveal
      const vars = {
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: Number(el.dataset.delay || 0),
      }

      if (direction === 'left') vars.x = -64
      else if (direction === 'right') vars.x = 64
      else if (direction === 'scale') vars.scale = 0.94
      else vars.y = 48

      gsap.from(el, {
        ...vars,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    gsap.utils.toArray('[data-stagger]', scope).forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]')
      if (!items.length) return

      gsap.from(items, {
        opacity: 0,
        y: 56,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: group, start: 'top 85%', once: true },
      })
    })

    gsap.utils.toArray('[data-count]', scope).forEach((el) => {
      const end = Number(el.dataset.count)
      const suffix = el.dataset.suffix || ''
      const counter = { value: 0 }

      el.textContent = `0${suffix}`
      gsap.to(counter, {
        value: end,
        duration: 2.2,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = `${Math.round(counter.value)}${suffix}`
        },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    })

    gsap.utils.toArray('[data-parallax]', scope).forEach((el) => {
      const amount = Number(el.dataset.parallax || 6)

      gsap.fromTo(
        el,
        { yPercent: -amount },
        {
          yPercent: amount,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    })
  }, rootRef)
}

/* ------------------------------ Smooth scrolling ------------------------------ */

let lenisInstance = null

/** Starts Lenis (synced with ScrollTrigger). Returns a cleanup function. */
export function startSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {}
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  })
  lenisInstance = lenis

  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    gsap.ticker.lagSmoothing(500, 33)
    lenis.destroy()
    lenisInstance = null
  }
}

/**
 * Scrolls to a section by id without touching `location.hash`
 * (the app uses the hash for routing, so plain #anchors would navigate away).
 */
export function scrollToSection(id) {
  const target = document.getElementById(id)
  if (!target) return

  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: -72, duration: 1.4 })
    return
  }

  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - 72,
    behavior: 'smooth',
  })
}

export function scrollToTop() {
  if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.4 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}
