import { ComponentType, PointerEvent, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Building2, FileText, Globe2, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SITE_TRANSLATIONS, SiteTranslation } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { ClinicProfile } from '../types/profile';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const UNIT_ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  building: Building2,
  globe: Globe2,
};

function UnitTiltCard({
  unit,
  index,
  ctaLabel,
}: {
  unit: SiteTranslation['rates']['locations'][number];
  index: number;
  ctaLabel: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  const Icon = UNIT_ICON_MAP[unit.icon] || Building2;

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

        <div
          style={{ transform: 'translateZ(18px)' }}
          className="relative z-10 flex items-start gap-4"
        >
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
            <p className="mt-3 text-xs text-[#D4B07A] leading-relaxed">{unit.detail}</p>

            <motion.a
              href="#consultation"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-medium champagne-btn whitespace-nowrap"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function UnitsSection({ profile }: { profile: ClinicProfile }) {
  const { lang } = useLanguage();
  const rates = SITE_TRANSLATIONS[lang].rates;
  const { images } = SITE_CONFIG;
  const clinician = profile;

  return (
    <section id="rates" className="relative bg-[#0E0B09] py-20 md:py-28 overflow-x-clip">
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
                {rates.eyebrow}
              </p>
            </StaggerItem>
          </StaggerGroup>
          <ScrollFormText
            as="h2"
            text={rates.headline}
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
                    src={images.officePreview}
                    alt={rates.officeAlt}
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
                    <span>{rates.officeBadge(clinician.name)}</span>
                  </div>
                  <span className="text-[11px] text-[#9E8F82]">50 min</span>
                </div>
              </motion.div>
              <div className="gpu-breath mt-4 h-[2px] w-3/4 origin-left rounded-full bg-gradient-to-r from-[#D4B07A] via-[#E8D2B0]/70 to-transparent" />
            </Reveal>
          </div>

          {/* Right Column: Two Attendance Units */}
          <div className="lg:col-span-7">
            <StaggerGroup stagger={0.14} delayChildren={0.08} className="space-y-7">
              {rates.locations.map((unit, idx) => (
                <StaggerItem key={idx} y={26}>
                  <UnitTiltCard unit={unit} index={idx} ctaLabel={rates.cta} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>

        {/* Clean Rates & Insurance Block */}
        <Reveal delay={0.12} className="mt-14">
          <div className="rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/25 p-7 sm:p-9 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D4B07A]/16">
              <div>
                <p className="text-xs tracking-[0.14em] text-[#D4B07A] flex items-center gap-2 mb-2">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{rates.howItWorksLabel}</span>
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#F7F1EA] font-medium">
                  {rates.summary}
                </h3>
              </div>
              <motion.a
                href="#consultation"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium champagne-btn whitespace-nowrap shrink-0"
              >
                <span>{rates.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.a>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {rates.items.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-[#0B0908]/80 border border-[#D4B07A]/16 p-5 flex flex-col justify-between gap-2"
                >
                  <p className="text-xs tracking-[0.1em] uppercase text-[#D4B07A]">
                    {item.label}
                  </p>
                  <p className="font-editorial text-3xl text-[#F7F1EA] font-medium tabular-nums">
                    {item.price}
                  </p>
                  <p className="text-xs sm:text-sm text-[#B5A89B] leading-relaxed">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs text-[#9E8F82] leading-relaxed">
              {rates.disclaimer}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
