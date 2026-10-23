import React, { useState, useEffect } from 'react'

/**
 * Uniform UserAvatar component across all admin & user interfaces.
 * Displays user's avatar image if valid, with graceful fallback to styled initials.
 */
export default function UserAvatar({
  user,
  src,
  name,
  size = 'md',
  className = '',
}) {
  const [imageError, setImageError] = useState(false)
  const avatarSrc = src !== undefined ? src : user?.avatar
  const displayName = name || user?.name || user?.username || 'User'

  // Reset error state if src changes
  useEffect(() => {
    setImageError(false)
  }, [avatarSrc])

  let resolvedSrc = avatarSrc
  if (resolvedSrc && typeof resolvedSrc === 'string' && resolvedSrc.startsWith('/uploads')) {
    resolvedSrc = `http://localhost:5000${resolvedSrc}`
  }

  const initials = displayName
    ? displayName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U'

  // Size mapping
  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-10 h-10 text-sm',
    xl: 'w-12 h-12 text-base',
  }[size] || 'w-9 h-9 text-xs'

  if (resolvedSrc && !imageError) {
    return (
      <img
        src={resolvedSrc}
        alt={displayName}
        onError={() => setImageError(true)}
        className={`${sizeClasses} rounded-full object-cover border border-zinc-200/80 dark:border-zinc-700/80 shrink-0 shadow-2xs ${className}`}
      />
    )
  }

  return (
    <div
      className={`${sizeClasses} rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-semibold flex items-center justify-center shadow-2xs shrink-0 border border-emerald-500/20 uppercase select-none ${className}`}
      title={displayName}
    >
      {initials || 'U'}
    </div>
  )
}
