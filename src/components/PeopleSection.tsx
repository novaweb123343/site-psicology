import { ComponentType, useRef } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Sparkles, Video } from 'lucide-react';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const PILLAR_ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  shield: ShieldCheck,
  sparkles: Sparkles,
  video: Video,
};

interface PeopleSectionProps {
  onSecretAdminTrigger?: () => void;
}

export function PeopleSection({ onSecretAdminTrigger }: PeopleSectionProps) {
  const { lang } = useLanguage();
  const peopleCopy = SITE_TRANSLATIONS[lang].people;
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleSecretTap = () => {
    if (!onSecretAdminTrigger) return;
    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
      onSecretAdminTrigger();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
    }, 900);
  };

  return (
    <section className="relative bg-[#0E0B09] py-20 md:py-28">
      <div className="editorial-divider mb-20 md:mb-24 -mt-20 md:-mt-28" />

      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div className="max-w-2xl">
            <StaggerGroup stagger={0.09} delayChildren={0.04}>
              <StaggerItem>
                <p
                  onClick={handleSecretTap}
                  className="text-xs tracking-[0.14em] text-[#D4B07A] mb-3 select-none cursor-default"
                >
                  {peopleCopy.eyebrow}
                </p>
              </StaggerItem>
            </StaggerGroup>
            <ScrollFormText
              as="h2"
              text={peopleCopy.headline}
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.12]"
              style={{
                fontSize: 'clamp(1.95rem, 3.4vw, 2.95rem)',
                textWrap: 'balance',
              }}
            />
          </div>
          <ScrollFormText
            as="p"
            text={peopleCopy.subtitle}
            className="text-sm text-[#9E8F82] max-w-sm leading-relaxed"
          />
        </div>

        <StaggerGroup
          stagger={0.13}
          delayChildren={0.1}
          className="grid grid-cols-1 md:grid-cols-3 gap-7"
        >
          {peopleCopy.stories.map((story, idx) => (
            <StaggerItem key={idx} y={28} className="h-full">
              <motion.article
                data-cursor="card"
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                className="group h-full flex flex-col rounded-[20px] overflow-hidden bg-[#140F0D] border border-[#D4B07A]/18 hover:border-[#E8D2B0]/55 hover:shadow-[0_24px_50px_-18px_rgba(212,176,122,0.22)] transition-all duration-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#1B1411]">
                  <img
                    src={story.image}
                    alt={story.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[150%] transition-transform duration-1000 ease-out w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF0D8]/18 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0D] via-transparent to-transparent opacity-80"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-editorial text-lg text-[#D4B07A] group-hover:text-[#F3E2C7] transition-colors tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="h-px w-8 bg-[#D4B07A]/30 group-hover:w-14 group-hover:bg-[#D4B07A]/70 transition-all duration-300" />
                    </div>
                    <h3 className="mt-2 font-editorial text-[22px] text-[#F5EFE8] font-medium leading-snug">
                      {story.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#B5A89B] leading-relaxed">
                      {story.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Private Practice Commitments */}
        <div className="mt-14 pt-12 border-t border-[#D4B07A]/14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#D4B07A]">
                {peopleCopy.pillarsEyebrow}
              </p>
              <h3 className="mt-1.5 font-editorial text-2xl sm:text-[26px] text-[#F5EFE8] font-medium">
                {peopleCopy.pillarsHeadline}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {peopleCopy.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICON_MAP[pillar.icon] || ShieldCheck;
              return (
                <div
                  key={idx}
                  className="rounded-[18px] bg-[#140F0D]/90 border border-[#D4B07A]/16 p-5 flex flex-col gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#0B0908] border border-[#D4B07A]/30 flex items-center justify-center text-[#D4B07A]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="font-editorial text-xl text-[#F5EFE8] font-medium">
                    {pillar.title}
                  </h4>
                  <p className="text-sm text-[#B5A89B] leading-relaxed">{pillar.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
