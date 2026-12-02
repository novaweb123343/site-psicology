import { ChangeEvent, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Clock, Lock, ShieldCheck, Upload, Video } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from './Reveal';

interface HeroSectionProps {
  heroPhotoUrl: string;
  psychologistName: string;
  isAdmin: boolean;
  onUploadHeroPhoto: (file: File) => void;
}

const BENEFITS = [
  'Clareza emocional para lidar com conflitos, escolhas e transições',
  'Autoconhecimento consistente para fortalecer limites e autoestima',
  'Estratégias acolhedoras para reduzir ansiedade e sobrecarga diária',
];

const SESSION_FEATURES = [
  { icon: Clock, label: '50 minutos', sub: 'Duração por sessão' },
  { icon: Video, label: 'Online ou presencial', sub: 'No seu melhor formato' },
  { icon: ShieldCheck, label: 'Sigilo absoluto', sub: 'Ética profissional' },
  { icon: Lock, label: 'Escuta individualizada', sub: 'Foco na sua história' },
];

const BOKEH_SPOTS = [
  { left: '8%', top: '18%', size: 6, opacity: 0.34, duration: 6.2, dx: 8, dy: -16 },
  { left: '18%', top: '62%', size: 4, opacity: 0.28, duration: 7.5, dx: -6, dy: -14 },
  { left: '42%', top: '14%', size: 5, opacity: 0.32, duration: 5.8, dx: 10, dy: 12 },
  { left: '54%', top: '76%', size: 7, opacity: 0.24, duration: 8.2, dx: -10, dy: -18 },
  { left: '66%', top: '26%', size: 5, opacity: 0.34, duration: 6.8, dx: 7, dy: 15 },
  { left: '88%', top: '20%', size: 8, opacity: 0.28, duration: 7.8, dx: -9, dy: -14 },
  { left: '92%', top: '58%', size: 5, opacity: 0.32, duration: 6.4, dx: -8, dy: 12 },
  { left: '74%', top: '68%', size: 4, opacity: 0.28, duration: 5.5, dx: 9, dy: -12 },
];

export function HeroSection({
  heroPhotoUrl,
  psychologistName,
  isAdmin,
  onUploadHeroPhoto,
}: HeroSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadHeroPhoto(file);
    e.target.value = '';
  };

  return (
    <section id="inicio" className="relative overflow-x-clip bg-[#090706]">
      {/* Studio Ambient Lighting & Warm Bokeh */}
      <div
        aria-hidden="true"
        className="gpu-breath pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 58% at 72% 38%, rgba(212, 176, 122, 0.18) 0%, rgba(120, 82, 44, 0.08) 42%, transparent 74%), radial-gradient(ellipse 45% 45% at 18% 35%, rgba(180, 137, 77, 0.10) 0%, transparent 70%)',
        }}
      />

      {BOKEH_SPOTS.slice(0, 5).map((spot, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="gpu-float pointer-events-none absolute rounded-full bg-[#E8D2B0]"
          style={{
            left: spot.left,
            top: spot.top,
            width: spot.size,
            height: spot.size,
            opacity: spot.opacity,
            animationDelay: `${idx * 0.6}s`,
            animationDuration: `${spot.duration}s`,
          }}
        />
      ))}

      {/* Main Seamless Hero Split */}
      <div className="relative max-w-6xl mx-auto px-6 pt-28 md:pt-36 pb-16 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Column: Staggered Monogram, Headline, Subtitle, 3 Benefits, Primary Gold CTA */}
          <div className="lg:col-span-6 relative z-20 pb-4 lg:pb-14">
            <StaggerGroup stagger={0.09} delayChildren={0.04} amount={0.02} margin="0px" once={true}>
              <StaggerItem>
                <div className="mb-6 flex items-center gap-3.5">
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 44 44"
                    fill="none"
                    aria-hidden="true"
                    className="gpu-spin-slow text-[#D4B07A] shrink-0"
                  >
                    <circle
                      cx="22"
                      cy="22"
                      r="20.5"
                      stroke="currentColor"
                      strokeWidth="0.9"
                      strokeOpacity="0.65"
                      strokeDasharray="4 3"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="16.5"
                      stroke="currentColor"
                      strokeWidth="0.5"
                      strokeOpacity="0.35"
                    />
                    <path
                      d="M22 11.5V32.5M15.5 16.5C15.5 21.5 18.2 24.2 22 24.2C25.8 24.2 28.5 21.5 28.5 16.5"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="text-xs tracking-[0.14em] text-[#D4B07A]">
                    Psicologia Clínica · Online e Presencial
                  </span>
                </div>
              </StaggerItem>

              <StaggerItem>
                <h1
                  className="font-editorial text-[#F7F1EA] font-medium leading-[1.06] tracking-[-0.01em] mb-5"
                  style={{
                    fontSize: 'clamp(2.45rem, 4.3vw, 3.85rem)',
                    textWrap: 'balance',
                  }}
                >
                  Conquiste sua{' '}
                  <span className="champagne-gradient-text italic font-normal">
                    autonomia emocional
                  </span>{' '}
                  e bem-estar.
                </h1>
              </StaggerItem>

              <StaggerItem>
                <p className="text-base md:text-[17px] leading-[1.68] text-[#C2B6A8] max-w-lg mb-7">
                  Cuidar da saúde emocional é um movimento de lucidez e respeito pela sua própria
                  história. O acompanhamento psicológico oferece um espaço seguro para elaborar
                  angústias, compreender padrões e viver com mais leveza.
                </p>
              </StaggerItem>

              <StaggerItem>
                <ul className="space-y-3 mb-9 max-w-lg">
                  {BENEFITS.map((benefit, idx) => (
                    <motion.li
                      key={idx}
                      whileHover={{ x: 6 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      className="flex items-start gap-3 text-[15px] text-[#E6DDD3] cursor-default"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 flex items-center justify-center w-4 h-4 rounded-full bg-[#D4B07A]/20 border border-[#D4B07A]/60 shrink-0"
                      >
                        <Check className="w-2.5 h-2.5 text-[#E8D2B0]" />
                      </span>
                      <span className="leading-relaxed">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>
              </StaggerItem>

              <StaggerItem>
                <div className="flex flex-wrap items-center gap-6">
                  <motion.a
                    href="#agendamento"
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full text-sm md:text-[15px] font-medium champagne-btn whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D2B0]"
                  >
                    <span>Agende sua consulta</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.a>
                  <a
                    href="#sinais"
                    className="text-sm text-[#C2B6A8] hover:text-[#E8D2B0] transition-colors border-b border-[#D4B07A]/30 hover:border-[#E8D2B0] pb-0.5 whitespace-nowrap shrink-0"
                  >
                    Como funciona
                  </a>
                </div>
              </StaggerItem>
            </StaggerGroup>
          </div>

          {/* Right Column: Seamless Blended Studio Portrait */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <Reveal delay={0.14} amount={0.02} margin="0px" once={true} className="relative w-full max-w-[520px] lg:max-w-none">
              <div className="relative h-[440px] sm:h-[520px] lg:h-[600px] w-full overflow-hidden group">
                {/* Soft Breathing Champagne Halo behind Portrait */}
                <div
                  aria-hidden="true"
                  className="gpu-breath pointer-events-none absolute inset-x-10 top-6 bottom-12 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 52% 40%, rgba(212, 176, 122, 0.24) 0%, rgba(122, 84, 46, 0.08) 48%, transparent 74%)',
                  }}
                />

                {/* Dual Counter-Rotating Orbital Rings behind Portrait */}
                <div
                  aria-hidden="true"
                  className="gpu-spin-slow pointer-events-none absolute inset-8 sm:inset-10 rounded-full border border-dashed border-[#D4B07A]/32"
                >
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]/90" />
                </div>
                <div
                  aria-hidden="true"
                  className="gpu-spin-rev-slow pointer-events-none absolute inset-14 sm:inset-16 rounded-full border border-[#D4B07A]/22"
                >
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#D4B07A]/80" />
                </div>

                {heroPhotoUrl ? (
                  <motion.img
                    src={heroPhotoUrl}
                    alt={`Fotografia profissional de ${psychologistName}`}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    fetchPriority="high"
                    whileHover={{ scale: 1.025 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover object-top"
                    style={{
                      maskImage:
                        'radial-gradient(ellipse 84% 88% at 54% 44%, black 52%, transparent 98%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 84% 88% at 54% 44%, black 52%, transparent 98%)',
                    }}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-center p-8">
                    <p className="font-editorial text-xl text-[#D4B07A]">
                      Espaço para fotografia profissional
                    </p>
                  </div>
                )}

                {/* Bottom Studio Fade */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090706] via-[#090706]/65 to-transparent"
                />

                {heroPhotoUrl && isAdmin && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-8 right-6 z-20 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0B0908]/88 border border-[#D4B07A]/35 text-xs text-[#E8D2B0] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Trocar foto</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Enviar fotografia profissional para o destaque inicial"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Signature Organic Curved Transition with Continuously Rotating Circular Arcs */}
      <div className="relative bg-[#0E0B09] pt-14 pb-16 md:pb-20">
        {/* Background Curved Surface Fill (z-[2]) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 84"
          preserveAspectRatio="none"
          className="absolute -top-[60px] md:-top-[76px] inset-x-0 z-[2] w-full h-[64px] md:h-[82px] pointer-events-none"
        >
          <defs>
            <linearGradient id="curveGlowStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(212, 176, 122, 0)" />
              <stop offset="35%" stopColor="rgba(232, 210, 176, 0.9)" />
              <stop offset="50%" stopColor="rgba(255, 243, 224, 1)" />
              <stop offset="65%" stopColor="rgba(232, 210, 176, 0.9)" />
              <stop offset="100%" stopColor="rgba(212, 176, 122, 0)" />
            </linearGradient>
          </defs>

          <path d="M0,84 C420,12 1020,12 1440,84 L1440,84 L0,84 Z" fill="#0E0B09" />

          {/* Base Golden Arch Hairline */}
          <path
            d="M0,82 C420,10 1020,10 1440,82"
            fill="none"
            stroke="rgba(212, 176, 122, 0.42)"
            strokeWidth="1.5"
          />

          {/* Flowing Animated Light Stream along the Curve */}
          <path
            d="M0,82 C420,10 1020,10 1440,82"
            fill="none"
            stroke="url(#curveGlowStroke)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="220 520"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-740"
              dur="4.2s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,82 C420,10 1020,10 1440,82"
            fill="none"
            stroke="rgba(243, 226, 199, 0.72)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="16 40"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="224"
              dur="5.2s"
              repeatCount="indefinite"
            />
          </path>

          {/* Orbiting Luminous Pearl Bead Gliding Along the Arch */}
          <circle r="4.5" fill="#FFF4DF">
            <animateMotion
              dur="5.2s"
              repeatCount="indefinite"
              path="M0,82 C420,10 1020,10 1440,82"
            />
          </circle>
        </svg>

        {/* Grand Unobstructed Continuously Rotating Concentric Circular Arcs framing "Agende sua sessão." (z-10) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[105px] md:-top-[135px] left-1/2 -translate-x-1/2 z-10 w-[260px] h-[260px] md:w-[340px] md:h-[340px]"
        >
          {/* Outer Spinning Golden Circular Arc */}
          <svg
            viewBox="0 0 360 360"
            fill="none"
            style={{ transformOrigin: '50% 50%' }}
            className="gpu-spin-med w-full h-full"
          >
            <circle
              cx="180"
              cy="180"
              r="170"
              stroke="rgba(212, 176, 122, 0.28)"
              strokeWidth="1.2"
              strokeDasharray="14 12"
            />
            <path
              d="M180 10 A170 170 0 0 1 350 180"
              stroke="rgba(248, 232, 204, 0.92)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M180 350 A170 170 0 0 1 10 180"
              stroke="rgba(212, 176, 122, 0.72)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="180" cy="10" r="5" fill="#FFF4DC" />
            <circle cx="180" cy="350" r="4" fill="#E8D2B0" />
          </svg>

          {/* Counter-Rotating Inner Circular Arc */}
          <svg
            viewBox="0 0 280 280"
            fill="none"
            style={{ transformOrigin: '50% 50%' }}
            className="gpu-spin-rev-med absolute inset-8 md:inset-10 w-[calc(100%-4rem)] md:w-[calc(100%-5rem)] h-[calc(100%-4rem)] md:h-[calc(100%-5rem)]"
          >
            <circle
              cx="140"
              cy="140"
              r="130"
              stroke="rgba(232, 210, 176, 0.25)"
              strokeWidth="1.1"
              strokeDasharray="6 9"
            />
            <path
              d="M140 10 A130 130 0 0 1 255 82"
              stroke="rgba(255, 244, 223, 0.95)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M140 270 A130 130 0 0 1 25 198"
              stroke="rgba(212, 176, 122, 0.78)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="255" cy="82" r="4" fill="#FFECC9" />
            <circle cx="25" cy="198" r="3.5" fill="#D4B07A" />
          </svg>
        </div>

        {/* Continuously Rotating Sculptural Astrolabe Medallion at the Apex of the Curve */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[88px] md:-top-[106px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-24 h-24 md:w-28 md:h-28"
        >
          {/* Ambient radial aura */}
          <div
            className="gpu-breath absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(232, 210, 176, 0.36) 0%, rgba(212, 176, 122, 0.12) 52%, transparent 74%)',
            }}
          />

          {/* Outer Rotating Ring + Golden Nodes */}
          <div className="gpu-spin-fast absolute inset-1 rounded-full border-2 border-dashed border-[#E8D2B0]/78">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FFF2DC]" />
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#D4B07A]" />
          </div>

          {/* Middle Counter-Rotating Ring */}
          <div className="gpu-spin-rev-fast absolute inset-3.5 rounded-full border border-[#D4B07A]/85 bg-[#0B0908]/92">
            <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]" />
            <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]" />
          </div>

          {/* Inner Rotating Geometric Petal Emblem */}
          <svg
            width="38"
            height="38"
            viewBox="0 0 44 44"
            fill="none"
            className="gpu-spin-med relative z-10 text-[#E8D2B0]"
          >
            <circle cx="22" cy="22" r="18" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.55" />
            <path
              d="M22 6C26 14 26 30 22 38C18 30 18 14 22 6Z"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeOpacity="0.9"
            />
            <path
              d="M6 22C14 18 30 18 38 22C30 26 14 26 6 22Z"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.72"
            />
            <circle cx="22" cy="22" r="3" fill="currentColor" />
          </svg>
        </div>

        <div className="relative z-20 max-w-6xl mx-auto px-6">
          <Reveal delay={0.05}>
            <div className="text-center mb-8">
              <h2
                className="font-editorial text-2xl sm:text-3xl text-[#F7F1EA] font-medium"
                style={{ textShadow: '0 2px 20px rgba(14, 11, 9, 0.98)' }}
              >
                Agende{' '}
                <span className="champagne-gradient-text italic font-normal">sua sessão.</span>
              </h2>
            </div>
          </Reveal>

          <StaggerGroup
            stagger={0.1}
            delayChildren={0.08}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#D4B07A]/16 border-y border-[#D4B07A]/14 py-6"
          >
            {SESSION_FEATURES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.label} y={18}>
                  <motion.div
                    data-cursor="card"
                    whileHover={{ y: -5, scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    className="group flex items-center justify-start sm:justify-center gap-3.5 px-4"
                  >
                    <div
                      style={{ animationDelay: `${idx * 0.4}s` }}
                      className="gpu-float w-10 h-10 rounded-xl bg-[#140F0D] border border-[#D4B07A]/22 group-hover:border-[#E8D2B0]/65 transition-all duration-300 flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-4 h-4 text-[#D4B07A] transition-transform duration-300 group-hover:scale-110" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#F5EFE8] whitespace-nowrap">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#9E8F82] whitespace-nowrap">{item.sub}</p>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          <Reveal delay={0.28}>
            <p className="mt-6 text-center text-xs sm:text-sm text-[#9E8F82] max-w-xl mx-auto leading-relaxed">
              O seu processo começa com a decisão que você toma hoje. Reserve um momento exclusivo
              para cuidar da sua saúde emocional.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
