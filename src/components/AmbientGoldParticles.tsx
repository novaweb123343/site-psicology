import { useEffect, useRef } from 'react';

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  isBokeh: boolean;
}

function createGoldSprite(kind: 'spark' | 'bokeh'): HTMLCanvasElement {
  const size = 64;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const half = size / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    if (kind === 'bokeh') {
      grad.addColorStop(0, 'rgba(255, 244, 224, 0.85)');
      grad.addColorStop(0.28, 'rgba(232, 204, 158, 0.42)');
      grad.addColorStop(0.62, 'rgba(182, 142, 86, 0.12)');
      grad.addColorStop(1, 'rgba(182, 142, 86, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 250, 238, 1)');
      grad.addColorStop(0.22, 'rgba(246, 224, 190, 0.88)');
      grad.addColorStop(0.52, 'rgba(212, 176, 122, 0.28)');
      grad.addColorStop(1, 'rgba(212, 176, 122, 0)');
    }
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, size, size);
  }
  return sprite;
}

export function AmbientGoldParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparkSprite = createGoldSprite('spark');
    const bokehSprite = createGoldSprite('bokeh');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const sparkCount = w < 640 ? 22 : 40;
    const bokehCount = w < 640 ? 8 : 16;

    const embers: Ember[] = [
      ...Array.from({ length: sparkCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.18 - Math.random() * 0.34,
        r: 3 + Math.random() * 6,
        alpha: 0.28 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
        isBokeh: false,
      })),
      ...Array.from({ length: bokehCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.08 - Math.random() * 0.16,
        r: 12 + Math.random() * 18,
        alpha: 0.16 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
        speed: 0.01 + Math.random() * 0.015,
        isBokeh: true,
      })),
    ];

    let rafId = 0;
    let lastDraw = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden || now - lastDraw < 28) return;
      lastDraw = now;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.phase += e.speed;
        e.x += e.vx + Math.sin(e.phase) * (e.isBokeh ? 0.16 : 0.26);
        e.y += e.vy;

        const pad = e.r + 12;
        if (e.y < -pad) {
          e.y = h + pad;
          e.x = Math.random() * w;
        }
        if (e.x < -pad) e.x = w + pad;
        if (e.x > w + pad) e.x = -pad;

        const pulse = e.isBokeh
          ? 0.72 + 0.28 * Math.sin(e.phase * 0.9)
          : 0.52 + 0.48 * Math.sin(e.phase * 1.4);
        ctx.globalAlpha = e.alpha * pulse;
        const img = e.isBokeh ? bokehSprite : sparkSprite;
        ctx.drawImage(img, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2]"
    />
  );
}
