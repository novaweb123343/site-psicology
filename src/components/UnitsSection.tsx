import { PointerEvent, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Globe2, ShieldCheck } from 'lucide-react';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const ATTENDANCE_UNITS = [
  {
    icon: Building2,
    title: 'Atendimento Presencial em Consultório',
    description:
      'Espaço estruturado, com isolamento acústico e ambientação acolhedora, preparado para receber adolescentes e adultos com total privacidade e conforto.',
    detail: 'Sessões individuais · Horários agendados com pontualidade',
  },
  {
    icon: Globe2,
    title: 'Consultório Digital (Online)',
    description:
      'Atendimento por videochamada criptografada para todo o Brasil e brasileiros no exterior, preservando o vínculo terapêutico, a escuta qualificada e o sigilo ético.',
    detail: 'Plataforma privada · Flexibilidade de agenda na sua rotina',
  },
];

function UnitTiltCard({
  unit,
  index,
}: {
  unit: (typeof ATTENDANCE_UNITS)[number];
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  const Icon = unit.icon;

  const handleEnter = () => {
    setHovered(true);
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current || rafRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const rect = rectRef.current || cardRef.current?.getBoundingClientRect();
      if (!rect) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      setTilt({
        rotateY: (px - 0.5) * 10,
        rotateX: (0.5 - py) * 10,
        glowX: Math.max(0, Math.min(100, px * 100)),
        glowY: Math.max(0, Math.min(100, py * 100)),
      });
    });
  };

  const handleLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    rectRef.current = null;
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div style={{ perspective: '1100px' }}>
      <motion.div
        ref={cardRef}
        data-cursor="card"
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
          scale: hovered ? 1.02 : 1,
        }}
        transition={{ type: 'spring', stiffness: 230, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative rounded-[20px] bg-[#140F0D] border p-6 sm:p-7 transition-colors duration-300 overflow-hidden ${
          hovered
            ? 'border-[#E8D2B0]/60 shadow-[0_24px_56px_-18px_rgba(212,176,122,0.3)]'
            : 'border-[#D4B07A]/20'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(circle 240px at ${tilt.glowX}% ${tilt.glowY}%, rgba(232, 210, 176, 0.14) 0%, rgba(212, 176, 122, 0.04) 50%, transparent 78%)`,
          }}
        />

        <div
          aria-hidden="true"
          style={{ animationDelay: `${index * 1.1}s` }}
          className="gpu-sheen pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#F3E2C7]/70 to-transparent"
        />

        <div style={{ transform: 'translateZ(18px)' }} className="relative z-10 flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0B0908] border border-[#D4B07A]/35 shadow-[0_0_16px_rgba(212,176,122,0.18)] flex items-center justify-center shrink-0 text-[#D4B07A]">
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-editorial text-2xl text-[#F5EFE8] font-medium">
              {unit.title}
            </h3>
            <ScrollFormText
              as="p"
              text={unit.description}
              className="mt-2 text-sm text-[#B5A89B] leading-relaxed"
            />
            <p className="mt-3 text-xs text-[#D4B07A]">{unit.detail}</p>

            <motion.a
              href="#agendamento"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-medium champagne-btn whitespace-nowrap"
            >
              <span>Agende um horário</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function UnitsSection() {
  return (
    <section className="relative bg-[#0E0B09] py-20 md:py-28 overflow-x-clip">
      <div className="editorial-divider mb-20 md:mb-24 -mt-20 md:-mt-28" />

      <div
        aria-hidden="true"
        style={{ animationDuration: '54s' }}
        className="gpu-spin-slow pointer-events-none hidden lg:block absolute -left-24 top-1/3 w-[340px] h-[340px] rounded-full border border-dashed border-[#D4B07A]/18"
      />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="mb-12 md:mb-14">
          <StaggerGroup stagger={0.08} delayChildren={0.04}>
            <StaggerItem>
              <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-3">
                Espaços de Acolhimento
              </p>
            </StaggerItem>
          </StaggerGroup>
          <ScrollFormText
            as="h2"
            text="Unidade de atendimento"
            className="font-editorial text-[#F7F1EA] font-medium leading-[1.12]"
            style={{
              fontSize: 'clamp(2rem, 3.4vw, 3rem)',
              textWrap: 'balance',
            }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Consultation Room Preview */}
          <div className="lg:col-span-5">
            <Reveal delay={0.08}>
              <motion.div
                data-cursor="card"
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                className="relative rounded-[22px] overflow-hidden border border-[#D4B07A]/25 hover:border-[#E8D2B0]/55 bg-[#140F0D] shadow-[0_24px_56px_-18px_rgba(0,0,0,0.85)] group transition-colors duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden relative">
                  <img
                    src="/src/assets/images/people_therapy_conversation_1796041030213.jpg"
                    alt="Ambiente reservado e acolhedor para sessões de psicoterapia"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[150%] transition-transform duration-1000 ease-out w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF0D8]/18 to-transparent"
                  />
                </div>
                <div className="p-5 border-t border-[#D4B07A]/16 flex items-center justify-between gap-3 bg-[#120D0B]">
                  <div className="flex items-center gap-2 text-xs text-[#E8D2B0]">
                    <ShieldCheck className="w-4 h-4 text-[#D4B07A] shrink-0" />
                    <span>Sigilo profissional & acolhimento</span>
                  </div>
                  <span className="text-[11px] text-[#9E8F82]">50 min</span>
                </div>
              </motion.div>
              <div
                className="gpu-breath mt-4 h-[2px] w-3/4 origin-left rounded-full bg-gradient-to-r from-[#D4B07A] via-[#E8D2B0]/70 to-transparent"
              />
            </Reveal>
          </div>

          {/* Right Column: Two Attendance Units with 3D Hover Tilt + Schedule CTAs */}
          <div className="lg:col-span-7">
            <StaggerGroup stagger={0.14} delayChildren={0.08} className="space-y-7">
              {ATTENDANCE_UNITS.map((unit, idx) => (
                <StaggerItem key={unit.title} y={26}>
                  <UnitTiltCard unit={unit} index={idx} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
