import React from 'react'
import { RemoteImage } from '@/components/user/shared'

/**
 * ProjectsMedia - Veltro Layout
 * Two large supporting showcase images presented side-by-side.
 *
 * Media dimensions matching Veltro portfolio-1:
 *  - Mobile: h-[288px] (h-72 = 72 * 4px)
 *  - Desktop: md:h-[500px] (md:h-125 = 125 * 4px)
 *  - Border radius: rounded-[10px] md:rounded-2xl
 */
export default function ProjectMedia({ title, images = [] }) {
  if (!images || images.length === 0) return null

  return (
    <section className="mt-8 grid animate-fade-in grid-cols-1 gap-6 sm:gap-8 md:mt-16 lg:grid-cols-2">
      {images.map((src, i) => (
        <div
          key={src + i}
          className="group overflow-hidden rounded-[10px] md:rounded-2xl bg-forest/5 shadow-md ring-1 ring-forest/10"
        >
          <RemoteImage
            src={src}
            alt={`${title} — preview ${i + 1}`}
            className="h-[288px] md:h-[500px] w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
      ))}
    </section>
  )
}
