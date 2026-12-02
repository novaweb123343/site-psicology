import { ChangeEvent, useRef } from 'react';
import { motion } from 'motion/react';
import { Lock, Upload } from 'lucide-react';
import { PsychologistProfile } from '../types/profile';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

interface AboutSectionProps {
  profile: PsychologistProfile;
  isAdmin: boolean;
  onOpenEditor: () => void;
  onUploadAboutPhoto: (file: File) => void;
}

export function AboutSection({
  profile,
  isAdmin,
  onOpenEditor,
  onUploadAboutPhoto,
}: AboutSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadAboutPhoto(file);
    e.target.value = '';
  };

  return (
    <section id="sobre" className="relative bg-[#0B0908] overflow-hidden">
      <div className="editorial-divider" />

      {/* Signature Diagonal Warm Champagne Studio Backdrop on Desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[44%] overflow-hidden"
        style={{
          background: 'linear-gradient(155deg, #E5CAA0 0%, #D4B07A 58%, #C0985E 100%)',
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
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <p className="text-xs tracking-[0.14em] text-[#D4B07A]">
                    Sobre a Profissional
                  </p>
                  {isAdmin && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onOpenEditor}
                      className="inline-flex items-center gap-1.5 text-xs text-[#C2B6A8] hover:text-[#E8D2B0] border-b border-[#D4B07A]/30 pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#D4B07A]" />
                      <span>Editar perfil (Admin)</span>
                    </motion.button>
                  )}
                </div>
              </StaggerItem>
            </StaggerGroup>

            <ScrollFormText
              as="h2"
              text={profile.nome}
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.08] mb-2"
              style={{
                fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)',
                textWrap: 'balance',
              }}
            />

            <Reveal delay={0.06} y={20}>
              <p className="text-sm text-[#D4B07A] tracking-wide tabular-nums mb-7">
                Psicóloga Clínica · {profile.crp}
              </p>
            </Reveal>

            <ScrollFormText
              as="p"
              text={profile.apresentacao}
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
                    Formação
                  </dt>
                  <dd className="sm:col-span-8 text-sm md:text-[15px] text-[#E6DDD3] leading-relaxed">
                    {profile.formacao}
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
                    Especializações
                  </dt>
                  <dd className="sm:col-span-8 text-sm md:text-[15px] text-[#E6DDD3] leading-relaxed">
                    {profile.especializacoes}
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
                    Abordagem Clínica
                  </dt>
                  <dd className="sm:col-span-8 text-sm md:text-[15px] text-[#E6DDD3] leading-relaxed">
                    {profile.abordagem}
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
                  <circle cx="22" cy="22" r="20" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.45" />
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
                {profile.aboutPhotoUrl ? (
                  <>
                    <img
                      src={profile.aboutPhotoUrl}
                      alt={`Retrato profissional de ${profile.nome}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0908]/55 via-transparent to-transparent"
                    />
                  </>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-center p-8">
                    <p className="font-editorial text-xl text-[#E8D2B0]">
                      Fotografia da Psicóloga
                    </p>
                  </div>
                )}

                {profile.aboutPhotoUrl && isAdmin && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-4 right-4 z-20 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0B0908]/88 border border-[#D4B07A]/35 text-xs text-[#E8D2B0] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Trocar retrato</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Enviar fotografia profissional para a seção Sobre"
                />
              </motion.div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
