import { PointerEvent, ReactNode, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BrainCircuit,
  Compass,
  HeartHandshake,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Waves,
} from 'lucide-react';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const DIFFERENTIALS = [
  {
    title: 'Escuta acolhedora e sem julgamentos.',
    detail:
      'Um espaço livre de pressões externas, onde suas emoções e pensamentos são recebidos com empatia e respeito.',
  },
  {
    title: 'Atendimento individualizado.',
    detail:
      'Cada processo terapêutico é conduzido conforme suas demandas, ritmo e objetivos singulares.',
  },
  {
    title: 'Respeito à história e ao momento de cada pessoa.',
    detail:
      'Olhar atento à sua trajetória de vida, sem fórmulas prontas ou soluções apressadas.',
  },
  {
    title: 'Ambiente seguro e profissional.',
    detail:
      'Sigilo absoluto e rigor ético em todas as etapas, tanto nos atendimentos presenciais quanto online.',
  },
  {
    title: 'Acompanhamento psicológico contínuo.',
    detail:
      'Continuidade clínica estruturada para sustentar mudanças duradouras e autonomia emocional.',
  },
];

const SESSION_MODALITIES = [
  {
    id: 'online',
    icon: Video,
    title: 'Atendimento Online',
    badge: 'Brasil e Exterior',
    description:
      'Videochamada privada com criptografia e sigilo ético no conforto da sua rotina.',
  },
  {
    id: 'presencial',
    icon: MapPin,
    title: 'Consultório Presencial',
    badge: 'Ambiente Reservado',
    description:
      'Espaço acolhedor com isolamento acústico e recepção discreta para sua tranquilidade.',
  },
  {
    id: 'individual',
    icon: HeartHandshake,
    title: 'Psicoterapia Individual',
    badge: 'Sessões de 50 min',
    description:
      'Acompanhamento semanal focado na sua história, autonomia emocional e clareza interna.',
  },
  {
    id: 'acolhimento',
    icon: Sparkles,
    title: 'Plantão & Avaliação Inicial',
    badge: 'Primeiro Passo',
    description:
      'Escuta estruturada para compreender suas demandas atuais e definir o melhor caminho clínico.',
  },
];

const CLINICAL_APPROACHES = [
  {
    number: '01',
    icon: Layers,
    tag: 'Profundidade',
    title: 'Psicanálise Clínica',
    description:
      'Escuta atenta ao inconsciente, à repetição de padrões afetivos, sonhos e conflitos profundos para ressignificar sua trajetória.',
  },
  {
    number: '02',
    icon: BrainCircuit,
    tag: 'Evidências',
    title: 'Terapia Cognitivo-Comportamental',
    description:
      'Ferramentas práticas para identificar pensamentos acelerados, reestruturar crenças limitantes e transformar hábitos emocionais.',
  },
  {
    number: '03',
    icon: Compass,
    tag: 'Direcionamento',
    title: 'Psicoterapia Breve & Focal',
    description:
      'Apoio clínico objetivo para atravessar momentos de transição, lutos, decisões importantes ou crises pontuais com segurança.',
  },
  {
    number: '04',
    icon: Waves,
    tag: 'Equilíbrio',
    title: 'Regulação Emocional & Ansiedade',
    description:
      'Manejo especializado de estresse crônico, crises de angústia, esgotamento profissional (burnout) e sobrecarga mental.',
  },
  {
    number: '05',
    icon: Users,
    tag: 'Relações',
    title: 'Vínculos, Limites & Casais',
    description:
      'Desenvolvimento de comunicação assertiva, limites saudáveis e compreensão dos padrões que se repetem nos relacionamentos.',
  },
  {
    number: '06',
    icon: ShieldCheck,
    tag: 'Autonomia',
    title: 'Autoestima & Autoconhecimento',
    description:
      'Fortalecimento da identidade pessoal, redução da autocobrança excessiva e construção de escolhas alinhadas ao que você sente.',
  },
];

const FLOATING_MOTES = [
  { left: '14%', top: '24%', size: 4, delay: 0 },
  { left: '84%', top: '20%', size: 3.5, delay: 0.35 },
  { left: '20%', top: '70%', size: 3, delay: 0.7 },
  { left: '78%', top: '64%', size: 4, delay: 0.2 },
  { left: '48%', top: '14%', size: 3, delay: 0.5 },
  { left: '65%', top: '42%', size: 2.5, delay: 0.9 },
  { left: '34%', top: '38%', size: 3, delay: 1.1 },
];

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

function TiltCard3D({ children, className = '', intensity = 14 }: TiltCard3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const [isHovered, setIsHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const handleEnter = () => {
    setIsHovered(true);
    if (ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!ref.current || rafRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const rect = rectRef.current || ref.current?.getBoundingClientRect();
      if (!rect) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      setTilt({
        rotateY: (px - 0.5) * intensity,
        rotateX: (0.5 - py) * intensity,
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
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div style={{ perspective: '1050px' }} className="h-full">
      <motion.div
        ref={ref}
        data-cursor="card"
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
          scale: isHovered ? 1.03 : 1,
        }}
        transition={{
          type: 'spring',
          stiffness: 230,
          damping: 20,
          mass: 0.65,
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative h-full overflow-hidden transition-colors duration-300 ${className} ${
          isHovered
            ? 'border-[#E8D2B0]/60 shadow-[0_24px_56px_-18px_rgba(212,176,122,0.32)]'
            : ''
        }`}
      >
        {/* Dynamic Cursor-Tracking Golden Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(circle 220px at ${tilt.glowX}% ${tilt.glowY}%, rgba(232, 210, 176, 0.16) 0%, rgba(212, 176, 122, 0.05) 48%, transparent 78%)`,
          }}
        />
        <div style={{ transform: 'translateZ(20px)' }} className="relative z-10 h-full">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

export function TherapySection() {
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const handlePointerEnter = () => {
    setHovered(true);
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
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
        rotateX: (0.5 - py) * 16,
        rotateY: (px - 0.5) * 16,
        glowX: Math.max(0, Math.min(100, px * 100)),
        glowY: Math.max(0, Math.min(100, py * 100)),
      });
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    rectRef.current = null;
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <section id="atendimento" className="relative bg-[#0B0908] py-24 md:py-32 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Staggered Narrative & 5 Differentials */}
          <div className="lg:col-span-6">
            <StaggerGroup stagger={0.09} delayChildren={0.04}>
              <StaggerItem>
                <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-4">
                  Atendimento Psicológico
                </p>
              </StaggerItem>
            </StaggerGroup>

            <ScrollFormText
              as="h2"
              text="Um espaço para você se reencontrar."
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.1] mb-6"
              style={{
                fontSize: 'clamp(2.1rem, 3.6vw, 3.2rem)',
                textWrap: 'balance',
              }}
            />

            <ScrollFormText
              as="p"
              text="Mais do que aliviar sintomas imediatos, a psicoterapia é um encontro regular com a própria clareza. Seja no consultório presencial ou no formato online, cada sessão é planejada para oferecer profundidade, presença e acolhimento genuíno."
              className="text-[15px] md:text-base leading-relaxed text-[#C2B6A8] mb-10 max-w-xl"
            />

            <StaggerGroup
              stagger={0.09}
              delayChildren={0.14}
              className="space-y-0 divide-y divide-[#D4B07A]/14 border-t border-b border-[#D4B07A]/14"
            >
              {DIFFERENTIALS.map((item, idx) => (
                <StaggerItem key={item.title} y={18}>
                  <motion.div
                    data-cursor="card"
                    whileHover={{ x: 8 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="group py-5 flex items-start gap-5"
                  >
                    <span className="font-editorial text-xl text-[#D4B07A] group-hover:text-[#F3E2C7] group-hover:scale-110 transition-all duration-200 tabular-nums shrink-0 pt-0.5">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-sans text-[15px] md:text-base font-medium text-[#F5EFE8] group-hover:text-[#E8D2B0] transition-colors duration-200">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#9E8F82] group-hover:text-[#C2B6A8] transition-colors duration-200 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>

          {/* Right Column: Continuously Orbiting + Hover-Interactive Concentric Champagne Card */}
          <div className="lg:col-span-6">
            <Reveal delay={0.14}>
              <div
                ref={cardRef}
                data-cursor="card"
                onPointerEnter={handlePointerEnter}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                style={{ perspective: '1150px' }}
                className="relative mx-auto max-w-[560px] min-h-[540px] flex items-center justify-center select-none py-6"
              >
                {/* Breathing & Expanding Ambient Radial Glow */}
                <div
                  aria-hidden="true"
                  className={`gpu-breath pointer-events-none absolute inset-4 rounded-full transition-transform duration-500 ${
                    hovered ? 'scale-110 opacity-95' : ''
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(212, 176, 122, 0.25) 0%, rgba(164, 118, 62, 0.09) 46%, transparent 72%)',
                  }}
                />

                {/* Outer Continuously Rotating Dashed Orbital Ring */}
                <div
                  aria-hidden="true"
                  className={`gpu-spin-slow pointer-events-none absolute inset-1 rounded-full border border-dashed transition-colors duration-300 ${
                    hovered ? 'border-[#E8D2B0]/65' : 'border-[#D4B07A]/26'
                  }`}
                >
                  <span
                    className={`absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E8D2B0] transition-opacity duration-300 ${
                      hovered ? 'opacity-100' : 'opacity-60'
                    }`}
                  />
                  <span
                    className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#D4B07A] transition-opacity duration-300 ${
                      hovered ? 'opacity-90' : 'opacity-45'
                    }`}
                  />
                </div>

                {/* Middle Continuously Counter-Rotating Champagne Ring */}
                <div
                  aria-hidden="true"
                  className={`gpu-spin-rev-slow pointer-events-none absolute inset-8 rounded-full border transition-colors duration-300 ${
                    hovered ? 'border-[#D4B07A]/65' : 'border-[#D4B07A]/32'
                  }`}
                >
                  <span
                    className={`absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#D4B07A] transition-opacity duration-300 ${
                      hovered ? 'opacity-100' : 'opacity-55'
                    }`}
                  />
                  <span
                    className={`absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#E8D2B0] transition-opacity duration-300 ${
                      hovered ? 'opacity-100' : 'opacity-55'
                    }`}
                  />
                </div>

                {/* Central Interactive 3D Tilt Card */}
                <motion.div
                  animate={{
                    rotateX: tilt.rotateX,
                    rotateY: tilt.rotateY,
                    scale: hovered ? 1.025 : 1,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 19,
                    mass: 0.65,
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className={`relative w-[92%] sm:w-[88%] rounded-[26px] bg-[#140F0D] border p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-colors duration-300 ${
                    hovered
                      ? 'border-[#E8D2B0]/70 shadow-[0_26px_70px_-18px_rgba(212,176,122,0.38)]'
                      : 'border-[#D4B07A]/30 shadow-2xl'
                  }`}
                >
                  {/* Dynamic Cursor-Tracking Golden Spotlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: hovered ? 1 : 0,
                      background: `radial-gradient(circle 270px at ${tilt.glowX}% ${tilt.glowY}%, rgba(232, 210, 176, 0.20) 0%, rgba(212, 176, 122, 0.07) 45%, transparent 75%)`,
                    }}
                  />

                  {/* Diagonal Champagne Sheen Sweep on Hover */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={hovered ? { x: ['-130%', '170%'] } : { x: '-130%' }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#F3E2C7]/14 to-transparent"
                  />

                  {/* Continuously Floating Golden Dust Motes */}
                  {FLOATING_MOTES.map((mote, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      style={{
                        left: mote.left,
                        top: mote.top,
                        width: mote.size,
                        height: mote.size,
                        animationDelay: `${mote.delay}s`,
                        animationDuration: `${4 + i * 0.35}s`,
                      }}
                      className={`gpu-float pointer-events-none absolute rounded-full bg-[#E8D2B0] transition-opacity duration-300 ${
                        hovered ? 'opacity-80' : 'opacity-35'
                      }`}
                    />
                  ))}

                  {/* Card Header */}
                  <div
                    style={{ transform: 'translateZ(18px)' }}
                    className="relative z-10 flex items-center justify-between border-b border-[#D4B07A]/18 pb-3.5"
                  >
                    <span className="text-xs tracking-[0.12em] text-[#D4B07A]">
                      Modalidades de Atendimento
                    </span>
                    <span className="text-xs text-[#C2B6A8]">
                      Online · Presencial · 50 min
                    </span>
                  </div>

                  {/* Animated Geometric Sanctuary Emblem + Parallax Headline */}
                  <div
                    style={{ transform: 'translateZ(30px)' }}
                    className="relative z-10 my-5 flex flex-col items-center text-center"
                  >
                    <div className="gpu-spin-slow mb-3">
                      <motion.svg
                        width="76"
                        height="76"
                        viewBox="0 0 110 110"
                        fill="none"
                        aria-hidden="true"
                        animate={{ scale: hovered ? 1.14 : 1 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="text-[#D4B07A]"
                      >
                      <motion.circle
                        cx="55"
                        cy="55"
                        r="46"
                        stroke="currentColor"
                        strokeWidth="0.75"
                        animate={{ strokeOpacity: hovered ? 0.9 : 0.45 }}
                        transition={{ duration: 0.3 }}
                      />
                      <motion.circle
                        cx="55"
                        cy="55"
                        r="32"
                        stroke="currentColor"
                        strokeWidth="0.95"
                        strokeDasharray="4 4"
                        animate={{ strokeOpacity: hovered ? 0.95 : 0.7 }}
                        transition={{ duration: 0.3 }}
                      />
                      <motion.path
                        d="M55 23C66 36 66 74 55 87C44 74 44 36 55 23Z"
                        stroke="currentColor"
                        strokeWidth="1.05"
                        animate={
                          hovered
                            ? { scale: 1.1, strokeOpacity: 1 }
                            : { scale: 1, strokeOpacity: 0.82 }
                        }
                        style={{ transformOrigin: '55px 55px' }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <motion.path
                        d="M23 55C36 44 74 44 87 55C74 66 36 66 23 55Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                        animate={
                          hovered
                            ? { scale: 1.1, strokeOpacity: 0.95 }
                            : { scale: 1, strokeOpacity: 0.55 }
                        }
                        style={{ transformOrigin: '55px 55px' }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <motion.circle
                        cx="55"
                        cy="55"
                        r="4"
                        fill="currentColor"
                        animate={
                          hovered
                            ? { scale: 1.55, opacity: 1 }
                            : { scale: 1, opacity: 0.55 }
                        }
                        style={{ transformOrigin: '55px 55px' }}
                        transition={{ duration: 0.35 }}
                      />
                    </motion.svg>
                    </div>

                    <motion.p
                      animate={hovered ? { y: -3 } : { y: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="font-editorial text-xl sm:text-2xl text-[#F5EFE8] leading-snug"
                    >
                      De onde você estiver, com a mesma qualidade e sigilo.
                    </motion.p>
                  </div>

                  {/* 4 Interactive Modality Cards inside the Sanctuary */}
                  <div style={{ transform: 'translateZ(24px)' }} className="relative z-10">
                    <StaggerGroup
                      stagger={0.09}
                      delayChildren={0.12}
                      className="pt-4 border-t border-[#D4B07A]/18 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left"
                    >
                      {SESSION_MODALITIES.map((mod) => {
                        const Icon = mod.icon;
                        return (
                          <StaggerItem key={mod.id} y={14}>
                            <TiltCard3D
                              intensity={16}
                              className="rounded-xl bg-[#0B0908]/85 border border-[#D4B07A]/18 p-3.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs font-medium text-[#E8D2B0]">
                                  <Icon className="w-3.5 h-3.5 text-[#D4B07A] shrink-0" />
                                  <span>{mod.title}</span>
                                </div>
                              </div>
                              <p className="mt-1 text-[10px] tracking-wider text-[#D4B07A]/80">
                                {mod.badge}
                              </p>
                              <p className="mt-1.5 text-[11px] text-[#B5A89B] leading-relaxed">
                                {mod.description}
                              </p>
                            </TiltCard3D>
                          </StaggerItem>
                        );
                      })}
                    </StaggerGroup>
                  </div>
                </motion.div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Expanded Clinical Approaches & Modalities Showcase with Interactive 3D Hover Tilt */}
        <div className="mt-20 md:mt-24 pt-16 border-t border-[#D4B07A]/14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
            <div className="max-w-2xl">
              <StaggerGroup stagger={0.08} delayChildren={0.04}>
                <StaggerItem>
                  <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-3">
                    Abordagens & Áreas de Atuação
                  </p>
                </StaggerItem>
              </StaggerGroup>
              <ScrollFormText
                as="h3"
                text="Diferentes caminhos clínicos para compreender e cuidar do que você sente."
                className="font-editorial text-[#F7F1EA] font-medium leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)',
                  textWrap: 'balance',
                }}
              />
            </div>
            <ScrollFormText
              as="p"
              text="Da escuta psicanalítica às estratégias cognitivas e de regulação emocional, cada sessão respeita a singularidade do seu momento."
              className="text-sm text-[#9E8F82] max-w-sm leading-relaxed"
            />
          </div>

          <StaggerGroup
            stagger={0.09}
            delayChildren={0.08}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {CLINICAL_APPROACHES.map((approach, idx) => {
              const Icon = approach.icon;
              return (
                <StaggerItem key={approach.number} y={24} className="h-full">
                  <TiltCard3D
                    intensity={15}
                    className="rounded-[20px] bg-[#140F0D] border border-[#D4B07A]/20 p-6 sm:p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div
                          style={{ animationDelay: `${idx * 0.3}s` }}
                          className="gpu-float w-10 h-10 rounded-xl bg-[#0B0908] border border-[#D4B07A]/35 shadow-[0_0_16px_rgba(212,176,122,0.18)] flex items-center justify-center text-[#D4B07A]"
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-editorial text-xl text-[#D4B07A]/80 tabular-nums">
                          {approach.number}.
                        </span>
                      </div>

                      <p className="text-[11px] tracking-[0.12em] text-[#D4B07A] mb-1.5">
                        {approach.tag}
                      </p>
                      <h4 className="font-editorial text-[22px] text-[#F5EFE8] font-medium leading-snug">
                        {approach.title}
                      </h4>
                      <p className="mt-2.5 text-sm text-[#B5A89B] leading-relaxed">
                        {approach.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#D4B07A]/12 flex items-center justify-between text-xs text-[#9E8F82]">
                      <span>Online & Presencial</span>
                      <span className="text-[#D4B07A]">50 min</span>
                    </div>
                  </TiltCard3D>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
