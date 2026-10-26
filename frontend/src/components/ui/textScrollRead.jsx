import * as React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { cn } from '@/lib/utils';

const TextScrollReadContext = React.createContext(undefined);

/**
 * Hook to consume scroll progress within a TextScrollRead wrapper.
 */
export function useTextScrollReadContext() {
  const context = React.useContext(TextScrollReadContext);
  if (!context) {
    throw new Error(
      'useTextScrollReadContext must be used within a TextScrollRead',
    );
  }
  return context;
}

/**
 * TextScrollRead container component that tracks scroll progress.
 */
export function TextScrollRead({
  spaceClass,
  offset = ['start end', 'center start'],
  children,
  className,
  ...props
}) {
  const ref = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: offset,
  });

  return (
    <TextScrollReadContext.Provider value={{ scrollYProgress }}>
      <div ref={ref} className={cn('relative', className)} {...props}>
        {children}
        <div className={cn('h-60', spaceClass)} />
      </div>
    </TextScrollReadContext.Provider>
  );
}

/**
 * TextScrollReadWrap animates y-position based on scrollYProgress.
 */
export function TextScrollReadWrap({
  yInput = [0, 1],
  yRange = [0, 240],
  style,
  ...props
}) {
  const { scrollYProgress } = useTextScrollReadContext();
  const y = useTransform(scrollYProgress, yInput, yRange);

  return (
    <motion.div
      style={{
        y,
        willChange: 'transform',
        ...style,
      }}
      {...props}
    />
  );
}

/**
 * ClipText reveals text progressively as the user scrolls by shifting the gradient clip.
 */
export function ClipText({
  className,
  style,
  ...props
}) {
  const { scrollYProgress } = useTextScrollReadContext();
  const backgroundPositionX = useTransform(
    scrollYProgress,
    [0, 1],
    ['100%', '0%'],
  );

  return (
    <motion.span
      className={cn(
        'bg-[length:200%_100%] text-transparent bg-clip-text bg-no-repeat bg-scroll',
        'bg-[linear-gradient(-90deg,rgba(0,0,0,0.05)_50%,rgb(0,0,0)_50%)] dark:bg-[linear-gradient(-90deg,rgba(255,255,255,0.15)_50%,rgb(255,255,255)_50%)]',
        className,
      )}
      style={{
        backgroundPositionX,
        ...style,
      }}
      {...props}
    />
  );
}

/**
 * Demo component showing practical usage of TextScrollRead.
 */
export function TextScrollReadDemo() {
  return (
    <div className="relative min-h-screen px-6 md:px-12">
      <TextScrollRead>
        <TextScrollReadWrap className="h-screen my-12 place-content-center md:w-4/5 mx-auto">
          <ClipText className="text-3xl md:text-4xl font-bold tracking-wide leading-normal uppercase">
            multidisciplinary creative studio specializing in brand strategy,
            product design, and digital experiences.
          </ClipText>
        </TextScrollReadWrap>
      </TextScrollRead>
    </div>
  );
}

export default TextScrollRead;
