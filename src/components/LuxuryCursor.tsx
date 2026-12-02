import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';

type CursorVariant = 'default' | 'interactive' | 'card' | 'brain' | 'text';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export function LuxuryCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  const visibleRef = useRef(false);
  const variantRef = useRef<CursorVariant>('default');

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  // Instant inner precision core
  const coreX = useSpring(rawX, { stiffness: 1200, damping: 50, mass: 0.1 });
  const coreY = useSpring(rawY, { stiffness: 1200, damping: 50, mass: 0.1 });

  // Silky trailing outer champagne ring
  const ringX = useSpring(rawX, { stiffness: 280, damping: 24, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 280, damping: 24, mass: 0.45 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointerQuery = window.matchMedia('(pointer: fine)');
    if (!finePointerQuery.matches) return;

    setEnabled(true);
    document.documentElement.classList.add('luxury-cursor-active');

    let rippleCounter = 0;

    const resolveVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest('input:not([type="checkbox"]):not([type="radio"]), textarea')) {
        return 'text';
      }
      if (
        target.closest(
          'a, button, [role="button"], select, label, [data-cursor="interactive"]'
        )
      ) {
        return 'interactive';
      }
      if (target.closest('[data-cursor="brain"]')) {
        return 'brain';
      }
      if (target.closest('[data-cursor="card"]')) {
        return 'card';
      }
      return 'default';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const nextVariant = resolveVariant(e.target);
      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
        setVariant(nextVariant);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      setPressed(true);
      const id = ++rippleCounter;
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 600);
    };

    const handlePointerUp = () => setPressed(false);
    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const handleMouseEnter = () => {
      visibleRef.current = true;
      setVisible(true);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      document.documentElement.classList.remove('luxury-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  const isExpanded = variant === 'interactive' || variant === 'card' || variant === 'brain';

  const ringScale =
    variant === 'brain'
      ? pressed
        ? 1.95
        : 2.35
      : variant === 'card'
      ? pressed
        ? 1.65
        : 1.95
      : variant === 'interactive'
      ? pressed
        ? 1.25
        : 1.62
      : variant === 'text'
      ? 0.55
      : pressed
      ? 0.82
      : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Expanding Click Shockwave Ripples */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ opacity: 0.75, scale: 0.35 }}
            animate={{ opacity: 0, scale: 2.8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: ripple.x,
              top: ripple.y,
            }}
            className="fixed -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-[#E8D2B0]/85"
          />
        ))}
      </AnimatePresence>

      {/* Outer Magnetic Orbital Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
        }}
        animate={{
          opacity: visible ? (variant === 'text' ? 0.25 : 1) : 0,
          scale: ringScale,
        }}
        transition={{
          opacity: { duration: 0.16 },
          scale: { type: 'spring', stiffness: 320, damping: 22 },
        }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center"
      >
        <span
          className={`absolute inset-0 rounded-full transition-opacity duration-200 ${
            isExpanded ? 'opacity-100 scale-115' : 'opacity-0 scale-80'
          }`}
          style={{
            background:
              variant === 'interactive'
                ? 'radial-gradient(circle, rgba(232,210,176,0.22) 0%, rgba(212,176,122,0.06) 62%, transparent 80%)'
                : 'radial-gradient(circle, rgba(212,176,122,0.16) 0%, rgba(212,176,122,0.04) 64%, transparent 80%)',
          }}
        />

        {/* Pure CSS GPU-Composited Rotating Outer Orbit */}
        <span
          className={`gpu-spin-fast absolute inset-0 rounded-full transition-colors duration-200 ${
            variant === 'brain'
              ? 'border border-dashed border-[#FFF0D8]/85'
              : variant === 'card'
              ? 'border border-dashed border-[#E8D2B0]/75'
              : variant === 'interactive'
              ? 'border-[1.5px] border-[#F3E2C7]/90'
              : 'border border-[#D4B07A]/65'
          }`}
        >
          <span
            className={`absolute -top-[2.5px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full transition-opacity duration-200 ${
              isExpanded
                ? 'bg-[#FFF5E4] opacity-100'
                : 'bg-[#E8D2B0] opacity-70'
            }`}
          />
          {(variant === 'card' || variant === 'brain') && (
            <span className="absolute -bottom-[2.5px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#D4B07A]" />
          )}
        </span>
      </motion.div>

      {/* Inner Precision Champagne Pearl Dot */}
      <motion.div
        style={{
          x: coreX,
          y: coreY,
        }}
        animate={{
          opacity: visible && variant !== 'text' ? 1 : 0,
          scale: pressed ? 0.55 : variant === 'interactive' ? 1.45 : isExpanded ? 0.85 : 1,
        }}
        transition={{
          opacity: { duration: 0.14 },
          scale: { type: 'spring', stiffness: 450, damping: 24 },
        }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
      >
        <span
          className="block w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, #FFF9EE 0%, #E8CFA8 52%, #B4894D 100%)',
          }}
        />
      </motion.div>
    </div>
  );
}
