import React, { useMemo } from 'react'

/**
 * Deterministic mini barcode rendered with pure CSS flex bars.
 * Bar widths derive directly from the ticket code string so each ticket
 * renders a consistent serial pattern without randomness or external assets.
 */
export default function TicketBarcode({
  code = 'REQ-0001',
  bars = 14,
  height = 'h-3.5',
  className = '',
}) {
  const pattern = useMemo(() => {
    const seed = String(code || 'REQ-0001')
    const out = []
    for (let i = 0; i < bars; i++) {
      const charCode = seed.charCodeAt(i % seed.length)
      const val = (charCode + i * 7) % 4
      const width = val === 0 ? 'w-[2px]' : val === 1 ? 'w-[1px]' : val === 2 ? 'w-[2.5px]' : 'w-[1px]'
      const gap = val === 3 ? 'mr-[2px]' : 'mr-[1px]'
      const opacity = val === 0 ? 'opacity-70' : val === 2 ? 'opacity-55' : 'opacity-35'
      out.push({ width, gap, opacity })
    }
    return out
  }, [code, bars])

  return (
    <div
      aria-hidden="true"
      className={`inline-flex items-stretch ${height} ${className}`}
    >
      {pattern.map((bar, idx) => (
        <span
          key={idx}
          className={`inline-block rounded-[0.5px] bg-zinc-700 dark:bg-zinc-300 ${bar.width} ${idx < pattern.length - 1 ? bar.gap : ''} ${bar.opacity}`}
        />
      ))}
    </div>
  )
}
