import { motion } from 'motion/react';
import { ArrowRight, Camera, Check, Clock, Lock, ShieldCheck, Video } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { ClinicProfile } from '../types/profile';
import { Reveal, StaggerGroup, StaggerItem } from './Reveal';

const FEATURE_ICONS = {
  clock: Clock,
  video: Video,
  shield: ShieldCheck,
  lock: Lock,
} as const;

const BOKEH_SPOTS = [
  { left: '8%', top: '18%', size: 6, opacity: 0.34, duration: 6.2 },
  { left: '18%', top: '62%', size: 4, opacity: 0.28, duration: 7.5 },
  { left: '42%', top: '14%', size: 5, opacity: 0.32, duration: 5.8 },
  { left: '54%', top: '76%', size: 7, opacity: 0.24, duration: 8.2 },
  { left: '66%', top: '26%', size: 5, opacity: 0.34, duration: 6.8 },
];

interface HeroSectionProps {
  profile: ClinicProfile;
  isAdmin?: boolean;
  isDemoMode?: boolean;
  onEditPhoto?: () => void;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['dr', 'dr.', 'dra', 'dra.', 'de', 'da', 'do'].includes(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'PS';
}

export function HeroSection({
  profile,
  isAdmin = false,
  isDemoMode = false,
  onEditPhoto,
}: HeroSectionProps) {
  const { lang } = useLanguage();
  const copy = SITE_TRANSLATIONS[lang];
  const resolvedPortrait = isDemoMode
    ? profile.portraitUrl.trim()
    : profile.portraitUrl || SITE_CONFIG.images.heroPortrait;
  return (
    <section id="home" className="relative overflow-x-clip bg-[#090706]">
      {/* Studio Ambient Lighting & Warm Bokeh */}
      <div
        aria-hidden="true"
        className="gpu-breath pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 58% at 72% 38%, rgba(212, 176, 122, 0.18) 0%, rgba(120, 82, 44, 0.08) 42%, transparent 74%), radial-gradient(ellipse 45% 45% at 18% 35%, rgba(180, 137, 77, 0.10) 0%, transparent 70%)',
        }}
      />

      {BOKEH_SPOTS.map((spot, idx) => (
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
          {/* Left Column */}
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
                    {profile.heroEyebrow || copy.clinicianDefaults.heroEyebrow}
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
                  {profile.heroHeadlineStart || copy.clinicianDefaults.heroHeadlineStart}{' '}
                  <span className="champagne-gradient-text italic font-normal">
                    {profile.heroHeadlineHighlight || copy.clinicianDefaults.heroHeadlineHighlight}
                  </span>{' '}
                  {profile.heroHeadlineEnd || copy.clinicianDefaults.heroHeadlineEnd}
                </h1>
              </StaggerItem>

              <StaggerItem>
                <p className="text-base md:text-[17px] leading-[1.68] text-[#C2B6A8] max-w-lg mb-7">
                  {profile.heroSubtitle || copy.clinicianDefaults.heroSubtitle}
                </p>
              </StaggerItem>

              <StaggerItem>
                <ul className="space-y-3 mb-9 max-w-lg">
                  {copy.hero.benefits.map((benefit, idx) => (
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
                    href="#consultation"
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full text-sm md:text-[15px] font-medium champagne-btn whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D2B0]"
                  >
                    <span>{profile.heroPrimaryCta || copy.clinicianDefaults.heroPrimaryCta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.a>
                  <a
                    href="#signals"
                    className="text-sm text-[#C2B6A8] hover:text-[#E8D2B0] transition-colors border-b border-[#D4B07A]/30 hover:border-[#E8D2B0] pb-0.5 whitespace-nowrap shrink-0"
                  >
                    {copy.hero.secondaryCta}
                  </a>
                </div>
                <p className="mt-5 text-xs text-[#A89888] tracking-wide">
                  {profile.name} - {profile.title} · {profile.cityState} · {profile.licenseNumber}
                </p>
              </StaggerItem>
            </StaggerGroup>
          </div>

          {/* Right Column: Studio Portrait */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <Reveal delay={0.14} amount={0.02} margin="0px" once={true} className="relative w-full max-w-[520px] lg:max-w-none">
              <div className="relative h-[440px] sm:h-[520px] lg:h-[600px] w-full overflow-hidden group">
                <div
                  aria-hidden="true"
                  className="gpu-breath pointer-events-none absolute inset-x-10 top-6 bottom-12 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 52% 40%, rgba(212, 176, 122, 0.24) 0%, rgba(122, 84, 46, 0.08) 48%, transparent 74%)',
                  }}
                />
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

                {resolvedPortrait ? (
                  <motion.img
                    src={resolvedPortrait}
                    alt={copy.hero.portraitAlt(profile.name, profile.title)}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    fetchPriority="high"
                    whileHover={{ scale: 1.025 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover object-top"
                    style={{
                      maskImage:
                        'radial-gradient(ellipse 76% 80% at 50% 42%, black 46%, transparent 96%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 76% 80% at 50% 42%, black 46%, transparent 96%)',
                    }}
                  />
                ) : isDemoMode ? (
                  <div className="w-full h-full flex flex-col items-center justify-center">
                    <div
                      className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border flex items-center justify-center shadow-2xl"
                      style={{
                        borderColor: 'rgba(var(--theme-rgb, 212, 176, 122), 0.45)',
                        background:
                          'radial-gradient(circle, rgba(var(--theme-rgb, 212, 176, 122), 0.16) 0%, rgba(14, 11, 9, 0.92) 72%)',
                      }}
                    >
                      <span className="font-editorial text-6xl sm:text-7xl champagne-gradient-text font-medium tracking-wider">
                        {getInitials(profile.name)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center px-6">
                    <div className="relative w-64 sm:w-72 aspect-[3/4] rounded-[28px] border border-dashed border-[#D4B07A]/45 bg-[#120D0A]/85 shadow-[0_28px_60px_-24px_rgba(0,0,0,0.85)] flex flex-col items-center justify-center gap-4 text-center px-6">
                      <div className="w-16 h-16 rounded-full border border-[#D4B07A]/35 bg-[#D4B07A]/10 flex items-center justify-center">
                        <Camera className="w-7 h-7 text-[#D4B07A]" />
                      </div>
                      <div>
                        <p className="font-editorial text-2xl sm:text-[26px] text-[#F3E2C7] font-medium tracking-wide">
                          {copy.hero.clientPhotoLabel}
                        </p>
                        <p className="mt-1.5 text-xs tracking-[0.12em] uppercase text-[#9E8F82]">
                          {copy.hero.clientPhotoSub}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090706] via-[#090706]/65 to-transparent"
                />

                {isAdmin && onEditPhoto && (
                  <button
                    type="button"
                    onClick={onEditPhoto}
                    className="absolute bottom-8 right-6 z-30 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E0B09]/92 border border-[#D4B07A]/60 text-xs font-medium text-[#F3E2C7] shadow-lg opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 hover:border-[#F3E2C7] cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#D4B07A]" />
                    <span>{copy.editPhoto}</span>
                  </button>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Organic Curved Transition */}
      <div className="relative bg-[#0E0B09] pt-14 pb-16 md:pb-20">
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
          <path
            d="M0,82 C420,10 1020,10 1440,82"
            fill="none"
            stroke="rgba(212, 176, 122, 0.42)"
            strokeWidth="1.5"
          />
          <path
            d="M0,82 C420,10 1020,10 1440,82"
            fill="none"
            stroke="url(#curveGlowStroke)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="220 520"
          >
            <animate attributeName="stroke-dashoffset" from="0" to="-740" dur="4.2s" repeatCount="indefinite" />
          </path>
          <path
            d="M0,82 C420,10 1020,10 1440,82"
            fill="none"
            stroke="rgba(243, 226, 199, 0.72)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="16 40"
          >
            <animate attributeName="stroke-dashoffset" from="0" to="224" dur="5.2s" repeatCount="indefinite" />
          </path>
          <circle r="4.5" fill="#FFF4DF">
            <animateMotion dur="5.2s" repeatCount="indefinite" path="M0,82 C420,10 1020,10 1440,82" />
          </circle>
        </svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[105px] md:-top-[135px] left-1/2 -translate-x-1/2 z-10 w-[260px] h-[260px] md:w-[340px] md:h-[340px]"
        >
          <svg viewBox="0 0 360 360" fill="none" className="gpu-spin-med w-full h-full">
            <circle cx="180" cy="180" r="170" stroke="rgba(212, 176, 122, 0.28)" strokeWidth="1.2" strokeDasharray="14 12" />
            <path d="M180 10 A170 170 0 0 1 350 180" stroke="rgba(248, 232, 204, 0.92)" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M180 350 A170 170 0 0 1 10 180" stroke="rgba(212, 176, 122, 0.72)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="180" cy="10" r="5" fill="#FFF4DC" />
            <circle cx="180" cy="350" r="4" fill="#E8D2B0" />
          </svg>
          <svg
            viewBox="0 0 280 280"
            fill="none"
            className="gpu-spin-rev-med absolute inset-8 md:inset-10 w-[calc(100%-4rem)] md:w-[calc(100%-5rem)] h-[calc(100%-4rem)] md:h-[calc(100%-5rem)]"
          >
            <circle cx="140" cy="140" r="130" stroke="rgba(232, 210, 176, 0.25)" strokeWidth="1.1" strokeDasharray="6 9" />
            <path d="M140 10 A130 130 0 0 1 255 82" stroke="rgba(255, 244, 223, 0.95)" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M140 270 A130 130 0 0 1 25 198" stroke="rgba(212, 176, 122, 0.78)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="255" cy="82" r="4" fill="#FFECC9" />
            <circle cx="25" cy="198" r="3.5" fill="#D4B07A" />
          </svg>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[88px] md:-top-[106px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-24 h-24 md:w-28 md:h-28"
        >
          <div
            className="gpu-breath absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(232, 210, 176, 0.36) 0%, rgba(212, 176, 122, 0.12) 52%, transparent 74%)',
            }}
          />
          <div className="gpu-spin-fast absolute inset-1 rounded-full border-2 border-dashed border-[#E8D2B0]/78">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FFF2DC]" />
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#D4B07A]" />
          </div>
          <div className="gpu-spin-rev-fast absolute inset-3.5 rounded-full border border-[#D4B07A]/85 bg-[#0B0908]/92">
            <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]" />
            <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]" />
          </div>
          <svg width="38" height="38" viewBox="0 0 44 44" fill="none" className="gpu-spin-med relative z-10 text-[#E8D2B0]">
            <circle cx="22" cy="22" r="18" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.55" />
            <path d="M22 6C26 14 26 30 22 38C18 30 18 14 22 6Z" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.9" />
            <path d="M6 22C14 18 30 18 38 22C30 26 14 26 6 22Z" stroke="currentColor" strokeWidth="1" strokeOpacity="0.72" />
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
                {copy.hero.curveTitleStart}{' '}
                <span className="champagne-gradient-text italic font-normal">
                  {copy.hero.curveTitleHighlight}
                </span>
              </h2>
            </div>
          </Reveal>

          <StaggerGroup
            stagger={0.1}
            delayChildren={0.08}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#D4B07A]/16 border-y border-[#D4B07A]/14 py-6"
          >
            {copy.hero.features.map((item, idx) => {
              const Icon = FEATURE_ICONS[item.key];
              return (
                <StaggerItem key={item.key} y={18}>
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
              {copy.hero.curveSubtitle}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
