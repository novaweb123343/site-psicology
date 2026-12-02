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
}

function createGoldSprite(): HTMLCanvasElement {
  const size = 48;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const half = size / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 246, 228, 1)');
    grad.addColorStop(0.28, 'rgba(242, 222, 192, 0.85)');
    grad.addColorStop(0.58, 'rgba(212, 176, 122, 0.28)');
    grad.addColorStop(1, 'rgba(212, 176, 122, 0)');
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

    const sprite = createGoldSprite();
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

    const count = w < 640 ? 20 : 34;
    const embers: Ember[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.22 - Math.random() * 0.38,
      r: 4.5 + Math.random() * 7.5,
      alpha: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.025,
    }));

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
        e.x += e.vx + Math.sin(e.phase) * 0.24;
        e.y += e.vy;

        if (e.y < -16) {
          e.y = h + 16;
          e.x = Math.random() * w;
        }
        if (e.x < -16) e.x = w + 16;
        if (e.x > w + 16) e.x = -16;

        const pulse = 0.55 + 0.45 * Math.sin(e.phase * 1.3);
        ctx.globalAlpha = e.alpha * pulse;
        ctx.drawImage(sprite, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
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
