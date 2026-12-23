import { motion } from 'motion/react';
import { Camera } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { ClinicProfile } from '../types/profile';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

interface AboutSectionProps {
  profile: ClinicProfile;
  isAdmin?: boolean;
  isDemoMode?: boolean;
  onEditPhoto?: () => void;
}

function getAboutInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['dr', 'dr.', 'dra', 'dra.', 'de', 'da', 'do'].includes(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'PS';
}

export function AboutSection({
  profile,
  isAdmin = false,
  isDemoMode = false,
  onEditPhoto,
}: AboutSectionProps) {
  const { lang } = useLanguage();
  const copy = SITE_TRANSLATIONS[lang];
  const { images } = SITE_CONFIG;
  const clinician = profile;
  const resolvedPortrait = isDemoMode
    ? profile.portraitUrl.trim()
    : profile.portraitUrl || images.aboutPortrait;

  return (
    <section id="about" className="relative bg-[#0B0908] overflow-hidden">
      <div className="editorial-divider" />

      {/* Signature Diagonal Warm Studio Backdrop on Desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[44%] overflow-hidden"
        style={{
          background:
            'linear-gradient(155deg, var(--theme-secondary, #E5CAA0) 0%, var(--theme-primary, #D4B07A) 58%, var(--theme-deep, #C0985E) 100%)',
          clipPath: 'polygon(22% 0, 100% 0, 100% 100%, 0% 100%)',
        }}
      >
        <div className="w-full h-1/2 -skew-y-12 bg-gradient-to-b from-transparent via-white/22 to-transparent gpu-breath" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Staggered Credentials & Presentation */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <StaggerGroup stagger={0.09} delayChildren={0.04}>
              <StaggerItem>
                <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-4">
                  {copy.about.eyebrow}
                </p>
              </StaggerItem>
            </StaggerGroup>

            <ScrollFormText
              as="h2"
              text={clinician.name}
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.08] mb-2"
              style={{
                fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)',
                textWrap: 'balance',
              }}
            />

            <Reveal delay={0.06} y={20}>
              <p className="text-sm text-[#D4B07A] tracking-wide tabular-nums mb-7">
                {clinician.title} · {clinician.licenseNumber} · {clinician.cityState}
              </p>
            </Reveal>

            <ScrollFormText
              as="p"
              text={clinician.bio}
              className="text-[15px] md:text-base leading-[1.75] text-[#C2B6A8] mb-8 max-w-xl"
            />

            <StaggerGroup
              stagger={0.1}
              delayChildren={0.16}
              className="divide-y divide-[#D4B07A]/16 border-y border-[#D4B07A]/16 max-w-xl"
            >
              <StaggerItem y={16}>
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="py-4.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 cursor-default"
                >
                  <dt className="sm:col-span-4 text-xs tracking-[0.1em] text-[#D4B07A] pt-0.5">
                    {copy.about.educationLabel}
                  </dt>
                  <dd className="sm:col-span-8 text-sm md:text-[15px] text-[#E6DDD3] leading-relaxed">
                    {clinician.education}
                  </dd>
                </motion.div>
              </StaggerItem>

              <StaggerItem y={16}>
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="py-4.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 cursor-default"
                >
                  <dt className="sm:col-span-4 text-xs tracking-[0.1em] text-[#D4B07A] pt-0.5">
                    {copy.about.focusLabel}
                  </dt>
                  <dd className="sm:col-span-8 text-sm md:text-[15px] text-[#E6DDD3] leading-relaxed">
                    {clinician.specialtiesSummary}
                  </dd>
                </motion.div>
              </StaggerItem>

              <StaggerItem y={16}>
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="py-4.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 cursor-default"
                >
                  <dt className="sm:col-span-4 text-xs tracking-[0.1em] text-[#D4B07A] pt-0.5">
                    {copy.about.approachLabel}
                  </dt>
                  <dd className="sm:col-span-8 text-sm md:text-[15px] text-[#E6DDD3] leading-relaxed">
                    {clinician.clinicalApproach}
                  </dd>
                </motion.div>
              </StaggerItem>
            </StaggerGroup>
          </div>

          {/* Right Column: Overlapping Animated Monogram Seal & Editorial Portrait */}
          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
            <Reveal delay={0.18} className="relative w-full max-w-[430px]">
              {/* Floating & Rotating Monogram Crest Overlapping the Diagonal Seam */}
              <div
                aria-hidden="true"
                className="hidden lg:flex absolute -left-10 top-12 z-20 w-24 h-24 rounded-full bg-[#0B0908]/94 border border-[#D4B07A]/60 shadow-[0_18px_46px_-12px_rgba(212,176,122,0.34)] items-center justify-center gpu-float"
              >
                <svg
                  width="76"
                  height="76"
                  viewBox="0 0 76 76"
                  fill="none"
                  className="absolute inset-0 m-auto text-[#D4B07A]/65 gpu-spin-slow"
                >
                  <circle
                    cx="38"
                    cy="38"
                    r="35"
                    stroke="currentColor"
                    strokeWidth="0.8"
                    strokeDasharray="3 5"
                  />
                </svg>
                <svg
                  width="46"
                  height="46"
                  viewBox="0 0 44 44"
                  fill="none"
                  className="relative z-10 text-[#D4B07A] gpu-spin-rev-slow"
                >
                  <circle
                    cx="22"
                    cy="22"
                    r="20"
                    stroke="currentColor"
                    strokeWidth="0.7"
                    strokeOpacity="0.45"
                  />
                  <path
                    d="M22 11.5V32.5M15.5 16.5C15.5 21.5 18.2 24.2 22 24.2C25.8 24.2 28.5 21.5 28.5 16.5"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <motion.div
                data-cursor="card"
                whileHover={{ y: -6, scale: 1.015 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                className="relative aspect-[3/4] w-full rounded-[22px] overflow-hidden bg-[#140F0D] border border-[#140F0D]/20 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.75)] group"
              >
                {resolvedPortrait ? (
                  <img
                    src={resolvedPortrait}
                    alt={copy.about.portraitAlt(clinician.name)}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : isDemoMode ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#140F0D]">
                    <span className="font-editorial text-7xl champagne-gradient-text font-medium tracking-wider">
                      {getAboutInitials(clinician.name)}
                    </span>
                    <span className="mt-3 text-xs tracking-[0.14em] uppercase text-[#A89888]">
                      {clinician.title}
                    </span>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-[#140F0D] border border-dashed border-[#D4B07A]/35 rounded-[22px] text-center px-8">
                    <div className="w-16 h-16 rounded-full border border-[#D4B07A]/35 bg-[#D4B07A]/10 flex items-center justify-center">
                      <Camera className="w-7 h-7 text-[#D4B07A]" />
                    </div>
                    <div>
                      <p className="font-editorial text-3xl text-[#F3E2C7] font-medium tracking-wide">
                        {copy.hero.clientPhotoLabel}
                      </p>
                      <p className="mt-2 text-xs tracking-[0.12em] uppercase text-[#9E8F82]">
                        {copy.hero.clientPhotoSub}
                      </p>
                    </div>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0908]/55 via-transparent to-transparent"
                />

                {isAdmin && onEditPhoto && (
                  <button
                    type="button"
                    onClick={onEditPhoto}
                    className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E0B09]/92 border border-[#D4B07A]/60 text-xs font-medium text-[#F3E2C7] shadow-lg opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 hover:border-[#F3E2C7] cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#D4B07A]" />
                    <span>{copy.editPhoto}</span>
                  </button>
                )}
              </motion.div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
