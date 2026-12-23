import { CSSProperties, ReactNode, useRef } from 'react';
import { motion, useInView, type Variants } from 'motion/react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  margin?: string;
  once?: boolean;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 28,
  amount = 0.08,
  once = true,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{
        duration: 0.68,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
  amount?: number;
  margin?: string;
  once?: boolean;
}

export function StaggerGroup({
  children,
  className = '',
  stagger = 0.08,
  delayChildren = 0.03,
  amount = 0.06,
  once = true,
}: StaggerGroupProps) {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  y?: number;
  x?: number;
}

export function StaggerItem({
  children,
  className = '',
  y = 24,
  x = 0,
}: StaggerItemProps) {
  const itemVariants: Variants = {
    hidden: { opacity: 0, y, x },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        duration: 0.62,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}

interface ScrollFormTextProps {
  text: string;
  highlightPhrase?: string;
  as?: 'h2' | 'h3' | 'p';
  className?: string;
  style?: CSSProperties;
}

/**
 * Forms headings word-by-word smoothly on scroll into view,
 * and smoothly reveals long body paragraphs without creating hundreds of heavy GPU layers.
 */
export function ScrollFormText({
  text,
  highlightPhrase,
  as = 'p',
  className = '',
  style,
}: ScrollFormTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.05 });
  const words = text.trim().split(/\s+/).filter(Boolean);
  const highlightIndices = new Set<number>();

  if (highlightPhrase) {
    const targetWords = highlightPhrase.trim().toLowerCase().split(/\s+/);
    for (let i = 0; i <= words.length - targetWords.length; i++) {
      let match = true;
      for (let j = 0; j < targetWords.length; j++) {
        const cleanWord = words[i + j].toLowerCase().replace(/[.,;:!?]/g, '');
        const cleanTarget = targetWords[j].replace(/[.,;:!?]/g, '');
        if (cleanWord !== cleanTarget) {
          match = false;
          break;
        }
      }
      if (match) {
        for (let j = 0; j < targetWords.length; j++) {
          highlightIndices.add(i + j);
        }
      }
    }
  }

  const Tag = as;

  if (words.length === 0) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  // Group long body prose into concise 3-word phrases to keep animation crisp while cutting DOM/GPU layers by 70%
  const chunks: { label: string; isHighlight: boolean }[] = [];
  const groupSize = as === 'p' && words.length > 14 ? 3 : 1;

  for (let i = 0; i < words.length; i += groupSize) {
    const slice = words.slice(i, i + groupSize);
    const hasHighlight = slice.some((_, offset) => highlightIndices.has(i + offset));
    chunks.push({ label: slice.join(' '), isHighlight: hasHighlight });
  }

  const chunkStagger = chunks.length > 14 ? 0.032 : 0.048;

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: chunkStagger,
        delayChildren: 0.03,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 18,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.52,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <Tag
      ref={containerRef as React.RefObject<HTMLHeadingElement & HTMLParagraphElement>}
      className={className}
      style={style}
    >
      {isInView ? (
        <span className="inline">
          {chunks.map((chunk, idx) => (
            <span key={`${idx}-${chunk.label}`}>
              <span
                className={`inline-block ${
                  chunk.isHighlight ? 'champagne-gradient-text italic font-normal' : ''
                }`}
              >
                {chunk.label}
              </span>
              {idx < chunks.length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>
      ) : (
        <motion.span
          variants={containerVariants}
          initial="hidden"
          animate="hidden"
          className="inline"
        >
          {chunks.map((chunk, idx) => (
            <span key={`${idx}-${chunk.label}`}>
              <motion.span
                variants={wordVariants}
                className={`inline-block ${
                  chunk.isHighlight ? 'champagne-gradient-text italic font-normal' : ''
                }`}
              >
                {chunk.label}
              </motion.span>
              {idx < chunks.length - 1 ? ' ' : ''}
            </span>
          ))}
        </motion.span>
      )}
    </Tag>
  );
}
