import { useState } from 'react'
import { ArrowRight, ImageOff } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Container({ className, ...props }) {
  return (
    <div
      className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10', className)}
      {...props}
    />
  )
}

export function Eyebrow({ children, tone = 'light', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em]',
        tone === 'dark'
          ? 'border-white/15 bg-white/5 text-lime-300'
          : 'border-forest/10 bg-white text-forest',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-lime-400" />
      {children}
    </span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = 'light',
  align = 'left',
  className,
}) {
  const dark = tone === 'dark'

  return (
    <div
      data-reveal
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2
        className={cn(
          'mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]',
          dark ? 'text-white' : 'text-forest',
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-4 text-base leading-relaxed sm:text-lg',
            dark ? 'text-white/70' : 'text-forest/65',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}

const ASSET_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api'
)
  .replace(/\/api\/?$/, '')
  .replace(/\/+$/, '')

/** <img> with a branded gradient fallback when the remote photo fails to load. */
export function RemoteImage({ src, alt, className, priority = false, ...props }) {
  const [failed, setFailed] = useState(false)
  const resolvedSrc =
    typeof src === 'string' && src.startsWith('/uploads') ? `${ASSET_ORIGIN}${src}` : src

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'grid place-items-center bg-linear-to-br from-forest via-forest-soft to-lime-500/70 text-white/60',
          className,
        )}
        {...props}
      >
        <ImageOff className="size-8" />
      </div>
    )
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
      {...props}
    />
  )
}

export function DotPattern({
  className,
  color = 'rgba(255,255,255,0.13)',
  size = 26,
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0', className)}
      style={{
        backgroundImage: `radial-gradient(${color} 1.4px, transparent 1.4px)`,
        backgroundSize: `${size}px ${size}px`,
      }}
    />
  )
}

const buttonTones = {
  lime: {
    button: 'bg-lime-400 text-forest hover:bg-lime-300',
    chip: 'bg-forest text-lime-400',
  },
  dark: {
    button: 'bg-forest text-white hover:bg-forest-soft',
    chip: 'bg-lime-400 text-forest',
  },
  outline: {
    button:
      'border-forest/15 bg-white text-forest hover:border-forest hover:bg-forest hover:text-white',
    chip: 'bg-forest text-lime-400',
  },
  glass: {
    button: 'border-white/20 bg-white/5 text-white hover:bg-white/15',
    chip: 'bg-lime-400 text-forest',
  },
}

/** Rounded CTA built on the shadcn Button, with a trailing arrow chip. */
export function PillButton({
  tone = 'dark',
  icon: Icon = ArrowRight,
  showIcon = true,
  className,
  href,
  target,
  rel,
  children,
  ...props
}) {
  const styles = buttonTones[tone]
  const pillClasses = cn(
    'group h-12 gap-3 rounded-full text-sm font-semibold',
    showIcon ? 'pl-6 pr-1.5' : 'px-6',
    styles.button,
    className,
  )
  const content = (
    <>
      {children}
      {showIcon && (
        <span
          className={cn(
            'grid size-9 place-items-center rounded-full transition-transform duration-300 group-hover:-rotate-45',
            styles.chip,
          )}
        >
          <Icon className="size-4" />
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        data-slot="button"
        className={cn(buttonVariants({ variant: 'default', size: 'default', className: pillClasses }))}
        {...props}
      >
        {content}
      </a>
    )
  }

  return (
    <Button className={pillClasses} {...props}>
      {content}
    </Button>
  )
}
