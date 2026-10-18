import React from 'react'

export function InstagramIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <defs>
        <radialGradient id="igRad" cx="30%" cy="107%" r="130%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6.5" fill="url(#igRad)" />
      <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="#ffffff" strokeWidth="1.8" fill="none" />
      <circle cx="12" cy="12" r="3.8" stroke="#ffffff" strokeWidth="1.8" fill="none" />
      <circle cx="16.5" cy="7.5" r="1.1" fill="#ffffff" />
    </svg>
  )
}

export function TikTokIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6.5" fill="#010101" />
      {/* Cyan chromatic aberration */}
      <path
        d="M16.5 7.2c-.8-.4-1.5-1.1-1.9-2-.1-.3-.2-.7-.2-1.1h-2.4v10.5c0 1.2-1 2.2-2.2 2.2-1.2 0-2.2-1-2.2-2.2s1-2.2 2.2-2.2c.2 0 .5 0 .7.1v-2.5c-.2 0-.5-.1-.7-.1-2.6 0-4.7 2.1-4.7 4.7s2.1 4.7 4.7 4.7c2.6 0 4.7-2.1 4.7-4.7v-6.3c1 .7 2.2 1.1 3.5 1.1V7.2c-.5 0-1-.1-1.5-.3z"
        fill="#25F4EE"
        transform="translate(-0.8, -0.6)"
        opacity="0.9"
      />
      {/* Magenta chromatic aberration */}
      <path
        d="M16.5 7.2c-.8-.4-1.5-1.1-1.9-2-.1-.3-.2-.7-.2-1.1h-2.4v10.5c0 1.2-1 2.2-2.2 2.2-1.2 0-2.2-1-2.2-2.2s1-2.2 2.2-2.2c.2 0 .5 0 .7.1v-2.5c-.2 0-.5-.1-.7-.1-2.6 0-4.7 2.1-4.7 4.7s2.1 4.7 4.7 4.7c2.6 0 4.7-2.1 4.7-4.7v-6.3c1 .7 2.2 1.1 3.5 1.1V7.2c-.5 0-1-.1-1.5-.3z"
        fill="#FE2C55"
        transform="translate(0.8, 0.6)"
        opacity="0.9"
      />
      {/* White center glyph */}
      <path
        d="M16.5 7.2c-.8-.4-1.5-1.1-1.9-2-.1-.3-.2-.7-.2-1.1h-2.4v10.5c0 1.2-1 2.2-2.2 2.2-1.2 0-2.2-1-2.2-2.2s1-2.2 2.2-2.2c.2 0 .5 0 .7.1v-2.5c-.2 0-.5-.1-.7-.1-2.6 0-4.7 2.1-4.7 4.7s2.1 4.7 4.7 4.7c2.6 0 4.7-2.1 4.7-4.7v-6.3c1 .7 2.2 1.1 3.5 1.1V7.2c-.5 0-1-.1-1.5-.3z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function TwitterXIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6.5" fill="#000000" />
      <path
        d="M17.15 5h2.46l-5.37 6.14L20.55 19h-4.96l-3.88-5.08L6.87 19H4.41l5.74-6.57L3.79 5h5.09l3.52 4.65L17.15 5zm-.86 12.53h1.36L8.09 6.4H6.62l9.67 11.13z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function ThreadsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6.5" fill="#101010" />
      <path
        d="M12.186 19.5c-2.41 0-4.22-.84-5.35-2.48-1.04-1.5-1.54-3.56-1.54-6.14 0-2.6.5-4.66 1.54-6.16 1.13-1.64 2.94-2.47 5.35-2.47 2.45 0 4.3.84 5.42 2.48 1.05 1.53 1.55 3.65 1.55 6.27h-2.31c0-2.12-.39-3.73-1.12-4.74-.78-.96-1.95-1.46-3.54-1.46-1.65 0-2.88.51-3.69 1.54-.86 1.09-1.29 2.68-1.29 4.73 0 2.03.43 3.63 1.29 4.73.81 1.03 2.04 1.54 3.69 1.54 1.5 0 2.66-.45 3.44-1.35.73-.83 1.13-2.03 1.18-3.57H12.2v-2.07h6.63c.07.76.1 1.62.1 2.54 0 2.84-.73 5.03-2.16 6.53-1.27 1.34-3.04 2.04-5.26 2.04z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function FacebookIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6.5" fill="#1877F2" />
      <path
        d="M16.5 12.5l.5-3.5h-3.4V6.7c0-1 .5-1.9 2-1.9h1.6V1.8s-1.5-.3-2.9-.3c-3 0-4.9 1.8-4.9 5.1v2.4H6.3v3.5h3.1V22h4.1v-9.5h3z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function GoogleIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6.5" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="0.8" />
      <path
        d="M17.8 12.2c0-.5-.04-1-.13-1.47H12v2.85h3.27c-.14.76-.57 1.4-1.2 1.84v1.53h1.94c1.14-1.05 1.79-2.6 1.79-4.75z"
        fill="#4285F4"
      />
      <path
        d="M12 18.2c1.65 0 3.03-.55 4.04-1.5l-1.94-1.53c-.55.37-1.25.59-2.1.59-1.61 0-2.98-1.09-3.47-2.55H6.5v1.58C7.54 16.85 9.61 18.2 12 18.2z"
        fill="#34A853"
      />
      <path
        d="M8.53 13.21c-.13-.37-.2-.77-.2-1.21s.07-.84.2-1.21V9.22H6.5A6.16 6.16 0 006 12c0 1 .25 1.95.5 2.78l2.03-1.57z"
        fill="#FBBC05"
      />
      <path
        d="M12 7.78c.9 0 1.7.31 2.34.92l1.75-1.75C15.03 5.98 13.65 5.5 12 5.5 9.61 5.5 7.54 6.85 6.5 8.89l2.03 1.57c.49-1.46 1.86-2.68 3.47-2.68z"
        fill="#EA4335"
      />
    </svg>
  )
}

export function DirectWebIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6.5" fill="#3F3F46" />
      <circle cx="12" cy="12" r="6.2" stroke="#FFFFFF" strokeWidth="1.4" />
      <path d="M5.8 12h12.4M12 5.8a8.5 8.5 0 010 12.4M12 5.8a8.5 8.5 0 000 12.4" stroke="#FFFFFF" strokeWidth="1.2" />
    </svg>
  )
}
