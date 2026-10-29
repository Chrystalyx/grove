import { RemoteImage } from '@/components/user/shared'

/** Two supporting images shown side by side. */
export default function ProjectMedia({ title, images }) {
  return (
    <section className="grid animate-fade-in gap-6 sm:grid-cols-2 sm:gap-8">
      {images.map((src, i) => (
        <div
          key={src}
          className="group aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-forest/5 shadow-sm"
        >
          <RemoteImage
            src={src}
            alt={`${title} — preview ${i + 1}`}
            className="size-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      ))}
    </section>
  )
}
