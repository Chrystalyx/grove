import React from 'react'
import { cn } from '@/lib/utils'
import { Macbook } from './macbook'

const DEFAULT_OPENSOURCE_VIDEO =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'

export function MacVideoMockup({
  videoSrc = DEFAULT_OPENSOURCE_VIDEO,
  poster = '/assets/service/Dashboard.webp',
  size = 'md',
  variant = 'macbook-air',
  color = 'starlight',
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
  controls = false,
  className,
  videoClassName,
  children,
}) {
  return (
    <div className={cn('flex h-full w-full items-center justify-center', className)}>
      <Macbook size={size} variant={variant} color={color}>
        {children || (
          <video
            key={videoSrc}
            src={videoSrc}
            poster={poster}
            autoPlay={autoPlay}
            loop={loop}
            muted={muted}
            playsInline={playsInline}
            controls={controls}
            className={cn('size-full object-cover', videoClassName)}
          />
        )}
      </Macbook>
    </div>
  )
}

export default MacVideoMockup
