import * as React from 'react';
import { useScroll, useTransform, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const TextGradientScrollContext = React.createContext({});

/**
 * Hook to access the TextGradientScroll context options.
 */
export function useGradientScroll() {
  const context = React.useContext(TextGradientScrollContext);
  return context;
}

/**
 * TextGradientScroll reveals words or letters progressively as the user scrolls.
 *
 * @param {Object} props
 * @param {string} props.text - The text string to animate.
 * @param {string} [props.className] - Container paragraph class name.
 * @param {'letter'|'word'} [props.type='letter'] - Reveal mode: by word or by letter.
 * @param {'none'|'soft'|'medium'} [props.textOpacity='soft'] - Background ghost text opacity.
 */
export function TextGradientScroll({
  text = '',
  className,
  type = 'letter',
  textOpacity = 'soft',
  ...props
}) {
  const ref = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start center', 'end center'],
  });

  const words = (text || '').split(' ');

  return (
    <TextGradientScrollContext.Provider value={{ textOpacity, type }}>
      <p ref={ref} className={cn('relative flex m-0 flex-wrap', className)} {...props}>
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;
          return type === 'word' ? (
            <Word key={i} progress={scrollYProgress} range={[start, end]}>
              {word}
            </Word>
          ) : (
            <Letter key={i} progress={scrollYProgress} range={[start, end]}>
              {word}
            </Letter>
          );
        })}
      </p>
    </TextGradientScrollContext.Provider>
  );
}

export const Word = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1]);
  const { textOpacity = 'soft' } = useGradientScroll();

  return (
    <span className="relative me-2 mt-2">
      <span
        className={cn('absolute select-none pointer-events-none', {
          'opacity-0': textOpacity === 'none',
          'opacity-10': textOpacity === 'soft',
          'opacity-30': textOpacity === 'medium',
        })}
      >
        {children}
      </span>
      <motion.span style={{ transition: 'all .5s', opacity }}>
        {children}
      </motion.span>
    </span>
  );
};

export const Letter = ({ children, progress, range }) => {
  if (typeof children === 'string') {
    const amount = range[1] - range[0];
    const step = amount / children.length;

    return (
      <span className="relative me-2 mt-2">
        {children.split('').map((char, i) => {
          const start = range[0] + i * step;
          const end = range[0] + (i + 1) * step;
          return (
            <Char key={`c_${i}`} progress={progress} range={[start, end]}>
              {char}
            </Char>
          );
        })}
      </span>
    );
  }
  return null;
};

export const Char = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1]);
  const { textOpacity = 'soft' } = useGradientScroll();

  return (
    <span>
      <span
        className={cn('absolute select-none pointer-events-none', {
          'opacity-0': textOpacity === 'none',
          'opacity-10': textOpacity === 'soft',
          'opacity-30': textOpacity === 'medium',
        })}
      >
        {children}
      </span>
      <motion.span
        style={{
          transition: 'all .5s',
          opacity,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
};

/**
 * Example demo component for TextGradientScroll.
 */
export function TextGradientScrollExample() {
  return (
    <div className="min-h-[200vh] w-full relative">
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-full max-w-5xl mx-auto p-4 items-center">
          <div className="flex p-4 text-2xl pt-14 w-[700px] max-w-full mx-auto h-[500px] flex-col items-start justify-end pointer-events-auto">
            <TextGradientScroll text="The text gradient scroll component is designed to enhance user interaction by providing a visually dynamic effect as the user scrolls through the text. Unlike static text, this effect offers a more engaging visual experience with smooth color transitions that change as the text is scrolled. The animated gradient shifts add a modern and interactive touch to the user experience. This example was created using Tailwind CSS and Framer Motion." />
          </div>
        </div>
      </div>

      <div className="h-[200vh]" aria-hidden="true" />
    </div>
  );
}

export default TextGradientScroll;
