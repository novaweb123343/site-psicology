import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';

interface IntroCurtainProps {
  brandName: string;
  onRevealStart?: () => void;
  onComplete: () => void;
}

interface GoldParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  wobbleSeed: number;
}

const GOLD_PALETTE = ['#FFF4DF', '#F3DFC1', '#D4B07A', '#C39453', '#E8D2B0'];

export function IntroCurtain({ brandName, onRevealStart, onComplete }: IntroCurtainProps) {
  const { lang } = useLanguage();
  const copy = SITE_TRANSLATIONS[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'draw' | 'dissolve' | 'reveal'>('draw');
  const [done, setDone] = useState(false);

  const displayBrand = brandName?.trim() || (lang === 'en' ? 'Clinical Psychology' : 'Psicologia Clínica');

  // Lock page scroll only while intro curtain is active
  useEffect(() => {
    if (done) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [done]);

  // Choreograph phases: draw -> dissolve -> reveal -> unmount
  useEffect(() => {
    if (done) return;

    const dissolveTimer = window.setTimeout(() => setPhase('dissolve'), 2400);
    const revealTimer = window.setTimeout(() => {
      setPhase('reveal');
      onRevealStart?.();
    }, 3850);
    const finishTimer = window.setTimeout(() => {
      setDone(true);
      onComplete();
    }, 5000);

    return () => {
      window.clearTimeout(dissolveTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
    };
  }, [done, onRevealStart, onComplete]);

  // Real Canvas Golden Dust Particle Dissolution synchronized with Phase 2
  useEffect(() => {
    if (done) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = document.createElement('canvas');
    sprite.width = 40;
    sprite.height = 40;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(20, 20, 0, 20, 20, 20);
      grad.addColorStop(0, 'rgba(255, 246, 228, 1)');
      grad.addColorStop(0.35, 'rgba(232, 210, 176, 0.85)');
      grad.addColorStop(0.7, 'rgba(212, 176, 122, 0.25)');
      grad.addColorStop(1, 'rgba(212, 176, 122, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 40, 40);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: GoldParticle[] = [];
    let spawnedDissolveBurst = false;
    let rafId = 0;

    const spawnLogoDissolveParticles = () => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2 - 22;
      const outerR = 84;
      const innerR = 62;

      // 1) Particles along outer & inner astrolabe rings
      for (let i = 0; i < 110; i++) {
        const angle = (i / 110) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(angle) * r + (Math.random() - 0.5) * 4;
        const py = cy + Math.sin(angle) * r + (Math.random() - 0.5) * 4;
        const speed = 0.7 + Math.random() * 2.6;
        particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 0.9,
          vy: Math.sin(angle) * speed - 0.55 - Math.random() * 1.1,
          size: 4 + Math.random() * 7,
          alpha: 0.78 + Math.random() * 0.22,
          decay: 0.0055 + Math.random() * 0.0065,
          color: GOLD_PALETTE[i % GOLD_PALETTE.length],
          wobbleSeed: Math.random() * Math.PI * 2,
        });
      }

      // 2) Particles along the central Psi monogram & wordmark area
      for (let i = 0; i < 90; i++) {
        const isStem = i < 36;
        const t = Math.random();
        let px = cx;
        let py = cy;
        if (isStem) {
          px = cx + (Math.random() - 0.5) * 6;
          py = cy - 40 + t * 80;
        } else if (i < 70) {
          const arcT = (t - 0.5) * Math.PI;
          px = cx + Math.sin(arcT) * 32 + (Math.random() - 0.5) * 5;
          py = cy - 16 + Math.cos(arcT) * 26 + (Math.random() - 0.5) * 5;
        } else {
          px = cx + (Math.random() - 0.5) * 260;
          py = cy + 122 + (Math.random() - 0.5) * 24;
        }

        const outAngle = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.8;
        const speed = 0.5 + Math.random() * 2.2;
        particles.push({
          x: px,
          y: py,
          vx: Math.cos(outAngle) * speed + (Math.random() - 0.5) * 0.8,
          vy: Math.sin(outAngle) * speed - 0.7 - Math.random() * 1.2,
          size: 4.5 + Math.random() * 7.5,
          alpha: 0.85 + Math.random() * 0.15,
          decay: 0.0052 + Math.random() * 0.0062,
          color: GOLD_PALETTE[i % GOLD_PALETTE.length],
          wobbleSeed: Math.random() * Math.PI * 2,
        });
      }
    };

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (elapsed >= 2350 && !spawnedDissolveBurst) {
        spawnedDissolveBurst = true;
        spawnLogoDissolveParticles();
      }

      if (elapsed < 2350 && Math.random() < 0.28 && particles.length < 32) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2 - 22;
        const a = Math.random() * Math.PI * 2;
        const rad = 35 + Math.random() * 75;
        particles.push({
          x: cx + Math.cos(a) * rad,
          y: cy + Math.sin(a) * rad,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -0.25 - Math.random() * 0.4,
          size: 3.5 + Math.random() * 5,
          alpha: 0.55,
          decay: 0.014,
          color: '#F3DFC1',
          wobbleSeed: Math.random() * Math.PI * 2,
        });
      }

      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.wobbleSeed += 0.06;
        p.x += p.vx + Math.sin(p.wobbleSeed) * 0.38;
        p.y += p.vy;
        p.vx *= 0.992;
        p.vy -= 0.012;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.drawImage(sprite, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [done]);

  const handleSkip = () => {
    setDone(true);
    onRevealStart?.();
    onComplete();
  };

  if (done) return null;

  const isDissolving = phase === 'dissolve' || phase === 'reveal';
  const isRevealing = phase === 'reveal';

  return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: isRevealing ? 0 : 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060403] overflow-hidden select-none"
      >
        {/* Warm Champagne Radial Halo behind Logo */}
        <motion.div
          animate={{
            scale: isDissolving ? [1, 1.55] : [0.85, 1.05],
            opacity: isRevealing ? 0 : isDissolving ? [0.9, 0.25] : [0.2, 0.82],
          }}
          transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute w-[480px] h-[480px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(232, 210, 176, 0.24) 0%, rgba(164, 118, 62, 0.08) 42%, transparent 72%)',
          }}
        />

        {/* Expanding Golden Shockwave Ring when Dissolving */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={
            isDissolving
              ? { scale: [0.85, 2.9], opacity: [0.78, 0] }
              : { scale: 0.6, opacity: 0 }
          }
          transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute w-48 h-48 rounded-full border border-[#E8D2B0]/55"
        />

        {/* Real Golden Dust Dissolution Particle Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-20"
        />

        {/* Center Golden Emblem & Wordmark that Draws then Dissolves */}
        <motion.div
          animate={
            isDissolving
              ? {
                  scale: 1.16,
                  opacity: 0,
                }
              : {
                  scale: 1,
                  opacity: 1,
                }
          }
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center text-center px-6 -mt-6"
        >
          <div className="relative flex items-center justify-center">
            <motion.svg
              width="180"
              height="180"
              viewBox="0 0 180 180"
              fill="none"
              className="drop-shadow-[0_0_22px_rgba(232,210,176,0.45)]"
            >
              <defs>
                <linearGradient id="introGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF5E1" />
                  <stop offset="45%" stopColor="#D4B07A" />
                  <stop offset="100%" stopColor="#9C7139" />
                </linearGradient>
              </defs>

              {/* Outer Astrolabe Circle Draw */}
              <motion.circle
                cx="90"
                cy="90"
                r="82"
                stroke="url(#introGoldGrad)"
                strokeWidth="1.2"
                strokeDasharray="6 5"
                initial={{ pathLength: 0, opacity: 0, rotate: -40 }}
                animate={{ pathLength: 1, opacity: 0.85, rotate: 0 }}
                transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '90px 90px' }}
              />

              {/* Inner Halo Ring Draw */}
              <motion.circle
                cx="90"
                cy="90"
                r="62"
                stroke="url(#introGoldGrad)"
                strokeWidth="1.4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.95 }}
                transition={{ duration: 1.3, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Fine Inner Orbit */}
              <motion.circle
                cx="90"
                cy="90"
                r="48"
                stroke="#E8D2B0"
                strokeWidth="0.65"
                strokeOpacity="0.45"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.45 }}
                transition={{ duration: 1.1, delay: 0.45 }}
                style={{ transformOrigin: '90px 90px' }}
              />

              {/* Signature Psychology Psi (Ψ) Monogram Stem */}
              <motion.path
                d="M90 48V132"
                stroke="url(#introGoldGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Signature Psychology Psi (Ψ) Curved Arms */}
              <motion.path
                d="M60 66C60 91 72 103 90 103C108 103 120 91 120 66"
                stroke="url(#introGoldGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.05, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Serifs / Finials */}
              <motion.path
                d="M82 48H98M82 132H98"
                stroke="#FFF3DC"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 0.9, scaleX: 1 }}
                transition={{ duration: 0.6, delay: 1.35 }}
                style={{ transformOrigin: '90px 90px' }}
              />
            </motion.svg>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 12, letterSpacing: '0.32em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.14em' }}
            transition={{ duration: 1.1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 font-editorial text-2xl sm:text-3xl champagne-gradient-text font-medium"
          >
            {displayBrand}
          </motion.p>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 0.75 }}
            transition={{ duration: 0.9, delay: 1.05, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 h-px w-36 bg-gradient-to-r from-transparent via-[#D4B07A] to-transparent"
          />
        </motion.div>

        {/* Subtle Skip Button */}
        <button
          type="button"
          onClick={handleSkip}
          className="fixed bottom-6 right-6 z-30 text-[11px] tracking-[0.14em] uppercase text-[#9E8F82] hover:text-[#E8D2B0] transition-colors cursor-pointer"
        >
          {copy.introSkip}
        </button>
      </motion.div>
  );
}
