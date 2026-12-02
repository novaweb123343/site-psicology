import { lazy, PointerEvent, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Brain, Sparkles } from 'lucide-react';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const BrainCanvas = lazy(() =>
  import('./BrainCanvas').then((m) => ({ default: m.BrainCanvas }))
);

const BRAIN_MECHANISMS = [
  {
    title: 'Amígdala & Alerta Constante',
    text: 'Dispara respostas contínuas de ansiedade e tensão quando o estresse se prolonga.',
  },
  {
    title: 'Córtex Pré-Frontal',
    text: 'A sobrecarga reduz a clareza mental, o foco e a regulação das emoções.',
  },
  {
    title: 'Neuroplasticidade',
    text: 'A psicoterapia fortalece novas conexões neurais para mais equilíbrio.',
  },
];

const EMOTIONAL_SIGNALS = [
  'Estar ansioso o tempo todo',
  'Estar irritado o tempo todo',
  'Se preocupar com a opinião alheia o tempo todo',
  'Estar triste o tempo todo',
  'Sensação de cansaço o tempo todo',
  'Estar em alerta o tempo todo',
  'Querer agradar a todos o tempo todo',
  'Se cobrar demais',
];

const AMBIENT_SPARKS = [
  { left: '10%', top: '20%', size: 4, duration: 5.5, dy: -16 },
  { left: '34%', top: '12%', size: 3, duration: 6.8, dy: 14 },
  { left: '62%', top: '16%', size: 4, duration: 6.1, dy: -14 },
  { left: '88%', top: '34%', size: 3.5, duration: 7.4, dy: -18 },
  { left: '16%', top: '76%', size: 3.5, duration: 6.4, dy: 12 },
  { left: '82%', top: '82%', size: 4, duration: 5.8, dy: -14 },
];

interface BrainSectionProps {
  modelBuffer?: ArrayBuffer | null;
}

export function BrainSection({ modelBuffer }: BrainSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);

  const [shouldMountBrain, setShouldMountBrain] = useState(false);
  const [panelHovered, setPanelHovered] = useState(false);
  const [hoveredSignalIdx, setHoveredSignalIdx] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  useEffect(() => {
    if (shouldMountBrain) return;

    const timer = window.setTimeout(() => {
      setShouldMountBrain(true);
    }, 5300);

    const el = sectionRef.current;
    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setShouldMountBrain(true);
            observer?.disconnect();
          }
        },
        { rootMargin: '180px 0px' }
      );
      observer.observe(el);
    }

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [shouldMountBrain]);

  const handleLeftPanelEnter = () => {
    setPanelHovered(true);
    if (leftPanelRef.current) {
      rectRef.current = leftPanelRef.current.getBoundingClientRect();
    }
  };

  const handleLeftPanelMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!leftPanelRef.current || rafRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const rect = rectRef.current || leftPanelRef.current?.getBoundingClientRect();
      if (!rect) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      setTilt({
        rotateY: (px - 0.5) * 7,
        rotateX: (0.5 - py) * 7,
        glowX: Math.max(0, Math.min(100, px * 100)),
        glowY: Math.max(0, Math.min(100, py * 100)),
      });
    });
  };

  const handleLeftPanelLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    rectRef.current = null;
    setPanelHovered(false);
    setHoveredSignalIdx(null);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <section ref={sectionRef} id="sinais" className="relative bg-[#070605] overflow-x-clip">
      {/* Subtle ambient glow behind the 3D Brain on the right */}
      <div
        aria-hidden="true"
        className="gpu-breath pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 52% at 76% 48%, rgba(232, 210, 176, 0.09) 0%, transparent 72%)',
        }}
      />

      {/* Ambient Floating Sparks */}
      {AMBIENT_SPARKS.map((spark, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{
            left: spark.left,
            top: spark.top,
            width: spark.size,
            height: spark.size,
            animationDuration: `${spark.duration}s`,
            animationDelay: `${i * 0.45}s`,
          }}
          className="gpu-float pointer-events-none absolute rounded-full bg-[#E8D2B0]/45"
        />
      ))}

      <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT: Rich Information + Neuroscience + 8 Pearl Signals with Interactive 3D Tilt */}
          <div className="md:col-span-6 lg:col-span-6 order-1" style={{ perspective: '1200px' }}>
            <motion.div
              ref={leftPanelRef}
              data-cursor="card"
              onPointerEnter={handleLeftPanelEnter}
              onPointerMove={handleLeftPanelMove}
              onPointerLeave={handleLeftPanelLeave}
              animate={{
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                scale: panelHovered ? 1.01 : 1,
              }}
              transition={{
                type: 'spring',
                stiffness: 210,
                damping: 22,
                mass: 0.7,
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className={`relative rounded-[26px] p-6 sm:p-8 border transition-colors duration-300 overflow-hidden ${
                panelHovered
                  ? 'border-[#D4B07A]/40 bg-[#110C0A]/75 shadow-[0_28px_70px_-22px_rgba(212,176,122,0.22)]'
                  : 'border-[#D4B07A]/14 bg-[#0B0908]/55'
              }`}
            >
              {/* Cursor-tracking golden radial glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: panelHovered ? 1 : 0,
                  background: `radial-gradient(circle 300px at ${tilt.glowX}% ${tilt.glowY}%, rgba(232, 210, 176, 0.12) 0%, rgba(212, 176, 122, 0.04) 48%, transparent 78%)`,
                }}
              />

              {/* Continuous Top Border Champagne Sheen */}
              <div
                aria-hidden="true"
                className="gpu-sheen pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#F3E2C7]/75 to-transparent"
              />

              <div style={{ transform: 'translateZ(18px)' }} className="relative z-10">
                <StaggerGroup stagger={0.08} delayChildren={0.04}>
                  <StaggerItem>
                    <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-2.5 flex items-center gap-2">
                      <Brain className="w-3.5 h-3.5" />
                      <span>Saúde Emocional & Neurociência</span>
                    </p>
                  </StaggerItem>
                </StaggerGroup>

                <ScrollFormText
                  as="h2"
                  text="Não é normal e não é saudável viver constantemente no limite."
                  highlightPhrase="não é saudável"
                  className="font-editorial text-[#F7F1EA] font-medium leading-[1.06] mb-3.5"
                  style={{
                    fontSize: 'clamp(1.95rem, 3.25vw, 2.85rem)',
                    textWrap: 'balance',
                  }}
                />

                <ScrollFormText
                  as="p"
                  text="Quando o cérebro permanece em estado de ameaça prolongada, emoções reprimidas e pensamentos acelerados passam a afetar seu sono, clareza e equilíbrio diário."
                  className="text-sm md:text-[15px] leading-relaxed text-[#B5A89B] mb-6"
                />

                {/* 8 Pearl-Sphere Signals matching reference */}
                <StaggerGroup
                  stagger={0.055}
                  delayChildren={0.08}
                  className="divide-y divide-[#D4B07A]/18 border-y border-[#D4B07A]/18"
                >
                  {EMOTIONAL_SIGNALS.map((signal, index) => {
                    const isRowHovered = hoveredSignalIdx === index;
                    return (
                      <StaggerItem key={signal} y={12}>
                        <motion.div
                          onPointerEnter={() => setHoveredSignalIdx(index)}
                          onPointerLeave={() => setHoveredSignalIdx(null)}
                          animate={{ x: isRowHovered ? 8 : 0 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                          className="py-2.5 flex items-center gap-4 cursor-default"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-4 w-4 rounded-full shrink-0 transition-transform duration-200 ${
                              isRowHovered ? 'scale-125' : 'scale-100'
                            }`}
                            style={{
                              background:
                                'radial-gradient(circle at 32% 28%, #FFF7EA 0%, #E8CFA8 38%, #B88B4E 76%, #745329 100%)',
                              boxShadow: isRowHovered
                                ? '0 0 14px rgba(243, 226, 199, 0.78), inset -2px -2px 4px rgba(105, 74, 34, 0.85)'
                                : '0 0 10px rgba(212, 176, 122, 0.32), inset -2px -2px 4px rgba(105, 74, 34, 0.7)',
                            }}
                          />
                          <span
                            className={`text-[13px] md:text-[14px] tracking-[0.02em] transition-colors duration-200 ${
                              isRowHovered ? 'text-[#FFF7EC]' : 'text-[#E6DDD3]'
                            }`}
                          >
                            {signal}
                          </span>
                        </motion.div>
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>

                {/* Compact 3-Card Neuroscience Summary inside Left Info Column */}
                <StaggerGroup
                  stagger={0.09}
                  delayChildren={0.14}
                  className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  {BRAIN_MECHANISMS.map((item, idx) => (
                    <StaggerItem key={item.title} y={14}>
                      <motion.div
                        whileHover={{ y: -5, borderColor: 'rgba(212, 176, 122, 0.55)' }}
                        transition={{ duration: 0.2 }}
                        style={{ animationDelay: `${idx * 0.45}s` }}
                        className="gpu-float h-full rounded-xl border border-[#D4B07A]/16 bg-[#120D0B]/75 p-3 transition-colors"
                      >
                        <p className="text-[11px] font-medium text-[#E8D2B0] flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-[#D4B07A] shrink-0" />
                          <span>{item.title}</span>
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#A6998C]">
                          {item.text}
                        </p>
                      </motion.div>
                    </StaggerItem>
                  ))}
                </StaggerGroup>

                <Reveal delay={0.2}>
                  <div className="mt-5 space-y-1.5">
                    <p className="text-xs leading-relaxed text-[#9E8F82]">
                      Esses sintomas não definem quem você é — são apenas um sinal de que você
                      precisa aprender a regular e equilibrar suas emoções.
                    </p>
                    <p className="text-sm font-medium text-[#E8D2B0]">
                      Não acumule suas dificuldades e tensões do dia a dia, cuide da sua saúde
                      mental.
                    </p>
                  </div>
                </Reveal>
              </div>
            </motion.div>
          </div>

          {/* RIGHT CORNER: Pure Dark-Space Interactive 3D Brain (Drag-to-Rotate Only) */}
          <div className="md:col-span-6 lg:col-span-6 order-2 flex items-center justify-end md:-mr-4 lg:-mr-8">
            <Reveal delay={0.1} className="w-full">
              <div data-cursor="brain" className="relative w-full">
                {shouldMountBrain ? (
                  <Suspense
                    fallback={
                      <div className="w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px] flex items-center justify-center">
                        <div className="w-24 h-24 rounded-full border border-[#D4B07A]/25 animate-pulse" />
                      </div>
                    }
                  >
                    <BrainCanvas modelBuffer={modelBuffer} />
                  </Suspense>
                ) : (
                  <div className="w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px]" />
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Warm Champagne Editorial Transition Band */}
      <div
        className="relative w-full py-8 md:py-10 px-6 border-y border-[#E8D2B0]/35 overflow-hidden"
        style={{
          background:
            'linear-gradient(90deg, #C79F65 0%, #E5C89B 50%, #C79F65 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="gpu-sheen pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        <div className="relative z-10 max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <Reveal delay={0.05}>
            <p className="font-editorial text-xl md:text-2xl font-medium text-[#140F0D] max-w-2xl leading-snug">
              Um acompanhamento psicológico estruturado ajuda você a construir equilíbrio, clareza e
              autonomia emocional de forma duradoura.
            </p>
          </Reveal>
          <motion.a
            href="#agendamento"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#140F0D] text-[#F5EFE8] text-sm font-medium hover:bg-[#231A16] shadow-[0_12px_28px_-8px_rgba(20,15,13,0.55)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#140F0D]"
          >
            <span>Agendar agora</span>
            <ArrowRight className="w-4 h-4 text-[#D4B07A] transition-transform duration-200 group-hover:translate-x-1" />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
