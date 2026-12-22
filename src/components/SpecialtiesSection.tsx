import { PointerEvent, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  BrainCircuit,
  Check,
  HeartPulse,
  Laptop,
  RotateCw,
} from 'lucide-react';
import { SITE_TRANSLATIONS, SiteTranslation } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const ICON_MAP = {
  brain: Brain,
  circuit: BrainCircuit,
  heart: HeartPulse,
  book: BookOpenCheck,
  laptop: Laptop,
} as const;

const AMBIENT_SPARKS = [
  { left: '8%', top: '28%', size: 4, duration: 5.2 },
  { left: '28%', top: '14%', size: 3, duration: 6.4 },
  { left: '52%', top: '86%', size: 4, duration: 5.8 },
  { left: '74%', top: '18%', size: 3.5, duration: 6.8 },
  { left: '92%', top: '72%', size: 4, duration: 5.4 },
];

type SpecialtyItem = SiteTranslation['specialties']['items'][number];

interface SpecialtyCardProps {
  item: SpecialtyItem;
  index: number;
  isPinned: boolean;
  onTogglePin: () => void;
  flipHint: string;
  flipAria: (title: string) => string;
  cta: string;
}

function SpecialtyCard({
  item,
  index,
  isPinned,
  onTogglePin,
  flipHint,
  flipAria,
  cta,
}: SpecialtyCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = ICON_MAP[item.icon];
  const isFlipped = isHovered || isPinned;

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') {
      setIsHovered(false);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isFlipped}
      aria-label={flipAria(item.title)}
      data-cursor="card"
      data-flipped={isFlipped ? 'true' : 'false'}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={onTogglePin}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTogglePin();
        }
      }}
      style={{ perspective: '1300px' }}
      className="relative h-[285px] w-full cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B07A] rounded-[20px]"
    >
      {/* FRONT FACE */}
      <div
        style={{
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          opacity: isFlipped ? 0 : 1,
          transition:
            'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s ease',
          transitionDelay: isFlipped ? '0s, 0.16s' : '0s, 0.2s',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transformStyle: 'preserve-3d',
          pointerEvents: isFlipped ? 'none' : 'auto',
        }}
        className="absolute inset-0 rounded-[20px] p-6 flex flex-col items-center justify-center text-center bg-[#120D0B] border border-[#D4B07A]/30 shadow-[0_16px_38px_-16px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          style={{ animationDelay: `${index * 0.7}s` }}
          className="gpu-sheen pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#F3E2C7]/85 to-transparent"
        />

        <div className="relative mb-4 flex items-center justify-center">
          <div
            aria-hidden="true"
            style={{ animationDuration: `${14 + index * 2}s` }}
            className="gpu-spin-med pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-[#D4B07A]/40"
          />
          <div
            style={{ animationDelay: `${index * 0.35}s` }}
            className="gpu-float relative w-16 h-16 rounded-2xl bg-[#0B0908] border border-[#D4B07A]/45 shadow-[0_0_22px_rgba(212,176,122,0.22)] flex items-center justify-center"
          >
            <Icon className="w-7 h-7 text-[#E8D2B0]" />
          </div>
        </div>

        <h3 className="font-editorial text-xl text-[#F5EFE8] font-medium leading-snug">
          {item.title}
        </h3>
        <p className="mt-1 text-[11px] text-[#D4B07A]/85 tracking-wide">
          {item.tagline}
        </p>

        <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] tracking-[0.08em] text-[#A89888]">
          <span className="gpu-spin-fast inline-flex">
            <RotateCw className="w-3 h-3 text-[#D4B07A]" />
          </span>
          <span>{flipHint}</span>
        </span>
      </div>

      {/* BACK FACE */}
      <div
        style={{
          transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(-180deg)',
          opacity: isFlipped ? 1 : 0,
          transition:
            'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s ease',
          transitionDelay: isFlipped ? '0s, 0.18s' : '0s, 0.16s',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transformStyle: 'preserve-3d',
          pointerEvents: isFlipped ? 'auto' : 'none',
        }}
        className="absolute inset-0 rounded-[20px] p-5 sm:p-6 flex flex-col items-center justify-between text-center bg-[#18120E] border border-[#E8D2B0]/75 shadow-[0_24px_54px_-14px_rgba(212,176,122,0.44)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(232, 210, 176, 0.22) 0%, transparent 65%)',
          }}
        />

        <div className="relative z-10 w-full">
          <p className="text-[10px] tracking-[0.14em] uppercase text-[#D4B07A] mb-1">
            {item.tagline}
          </p>
          <h3 className="font-editorial text-xl text-[#F7F1EA] font-medium">
            {item.title}
          </h3>
          <p className="mt-2.5 text-xs text-[#C2B6A8] leading-relaxed">
            {item.summary}
          </p>

          <ul className="mt-3 space-y-1 text-[11px] text-[#E8D2B0]/95">
            {item.highlights.map((hl) => (
              <li key={hl} className="inline-flex items-center gap-1.5 mx-1.5">
                <Check className="w-3 h-3 text-[#D4B07A] shrink-0" />
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        </div>

        <a
          href="#consultation"
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 mt-2 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium champagne-btn whitespace-nowrap"
        >
          <span>{cta}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-4 h-[2.5px] rounded-full bg-gradient-to-r from-[#A4763E] via-[#F2DEC0] to-[#A4763E]"
        />
      </div>
    </div>
  );
}

const ROTATING_ICONS: ReadonlyArray<SpecialtyItem['icon']> = [
  'brain',
  'heart',
  'circuit',
  'book',
  'laptop',
];

interface SpecialtiesSectionProps {
  customSpecialties?: string[];
  clinicianName?: string;
}

export function SpecialtiesSection({
  customSpecialties,
  clinicianName,
}: SpecialtiesSectionProps = {}) {
  const { lang } = useLanguage();
  const specialtiesCopy = SITE_TRANSLATIONS[lang].specialties;
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const hasCustom = Array.isArray(customSpecialties) && customSpecialties.length > 0;
  const items: ReadonlyArray<SpecialtyItem> = hasCustom
    ? customSpecialties.map((label, idx) => ({
        id: `custom-${idx}`,
        title: label,
        icon: ROTATING_ICONS[idx % ROTATING_ICONS.length],
        tagline: lang === 'en' ? 'Area of Care' : 'Área de Atuação',
        summary:
          lang === 'en'
            ? `Individualized psychological support focused on ${label.toLowerCase()}, conducted with ethics, empathy, and confidentiality.`
            : `Acompanhamento psicológico individualizado com foco em ${label.toLowerCase()}, conduzido com ética, escuta acolhedora e sigilo.`,
        highlights:
          lang === 'en'
            ? ['Confidential space', 'Individual pace']
            : ['Sigilo profissional', 'No seu ritmo'],
      }))
    : specialtiesCopy.items;

  const gridColsClass =
    hasCustom && items.length <= 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
      : hasCustom && items.length === 3
        ? 'grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto'
        : hasCustom && items.length === 4
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5';

  const headline = hasCustom
    ? lang === 'en'
      ? `Specialized care offered by ${clinicianName || 'this specialist'}`
      : `Especialidades e áreas de atendimento de ${clinicianName || 'atendimento'}`
    : specialtiesCopy.headline;

  return (
    <section className="relative bg-[#0E0B09] py-16 md:py-22 overflow-x-clip">
      <div className="editorial-divider mb-16 md:mb-20 -mt-16 md:-mt-22" />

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
            animationDelay: `${i * 0.5}s`,
          }}
          className="gpu-float pointer-events-none absolute rounded-full bg-[#E8D2B0]/55"
        />
      ))}

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-10">
          <StaggerGroup stagger={0.07} delayChildren={0.03}>
            <StaggerItem>
              <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-2">
                {specialtiesCopy.eyebrow}
              </p>
            </StaggerItem>
          </StaggerGroup>
          <ScrollFormText
            as="h2"
            text={headline}
            className="font-editorial text-[#F7F1EA] font-medium leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
          />
        </div>

        <StaggerGroup
          stagger={0.08}
          delayChildren={0.08}
          className={`grid ${gridColsClass} gap-4`}
        >
          {items.map((item, idx) => (
            <StaggerItem key={item.id} y={24} className="h-full">
              <SpecialtyCard
                item={item}
                index={idx}
                isPinned={pinnedId === item.id}
                onTogglePin={() => setPinnedId((prev) => (prev === item.id ? null : item.id))}
                flipHint={specialtiesCopy.flipHint}
                flipAria={specialtiesCopy.flipAria}
                cta={specialtiesCopy.cta}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
