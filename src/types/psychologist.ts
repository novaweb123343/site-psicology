import { ClinicProfile } from './profile';

export const PSYCHOLOGIST_STATUSES = ['published', 'disabled'] as const;
export type PsychologistStatus = (typeof PSYCHOLOGIST_STATUSES)[number];

export interface PsychologistDemo {
  id: string;
  slug: string;
  name: string;
  professionalTitle: string;
  profilePhoto: string;
  biography: string;
  specialties: string[];
  email: string;
  phone: string;
  address: string;
  primaryColor: string;
  secondaryColor: string;
  status: PsychologistStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface PsychologistInput {
  name: string;
  professionalTitle: string;
  profilePhoto: string;
  biography: string;
  specialties: string[];
  email: string;
  phone: string;
  address: string;
  primaryColor: string;
  secondaryColor: string;
  status: PsychologistStatus;
  slug?: string;
}

export const PSYCHOLOGIST_LIMITS = {
  slugMin: 2,
  slugMax: 80,
  name: 100,
  professionalTitle: 100,
  profilePhoto: 500,
  biography: 1500,
  maxSpecialties: 12,
  specialtyItem: 80,
  email: 150,
  phone: 30,
  address: 200,
} as const;

export const DEFAULT_PRIMARY_COLOR = '#D4B07A';
export const DEFAULT_SECONDARY_COLOR = '#E8D2B0';

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function isValidSlug(slug: string): boolean {
  return (
    slug.length >= PSYCHOLOGIST_LIMITS.slugMin &&
    slug.length <= PSYCHOLOGIST_LIMITS.slugMax &&
    SLUG_REGEX.test(slug)
  );
}

export function isValidHexColor(color: string): boolean {
  return HEX_COLOR_REGEX.test(color.trim());
}

/**
 * Converts a display name such as "Dr. Jane Smith" or "Dra. Ana Júlia" into a URL-safe slug.
 */
export function slugifyName(raw: string): string {
  const normalized = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, PSYCHOLOGIST_LIMITS.slugMax)
    .replace(/-+$/g, '');
  return normalized.length >= PSYCHOLOGIST_LIMITS.slugMin ? normalized : '';
}

export function buildUniqueSlugFromSet(baseName: string, existingSlugs: Set<string>): string {
  const base = slugifyName(baseName) || 'psicologa';
  if (!existingSlugs.has(base)) return base;

  for (let i = 2; i < 1000; i += 1) {
    const suffix = `-${i}`;
    const trimmedBase = base.slice(0, PSYCHOLOGIST_LIMITS.slugMax - suffix.length).replace(/-+$/g, '');
    const candidate = `${trimmedBase}${suffix}`;
    if (!existingSlugs.has(candidate)) {
      return candidate;
    }
  }
  return `${base.slice(0, 68)}-${Date.now().toString(36)}`;
}

/**
 * Maps an independent PsychologistDemo strictly into the ClinicProfile shape
 * consumed by the visual template, localized to the active language ('en' or 'pt'),
 * with zero fallback to another clinician's data.
 */
export function psychologistToClinicProfile(
  demo: PsychologistDemo,
  lang: 'pt' | 'en' = 'en'
): ClinicProfile {
  const isEn = lang === 'en';
  const specialtiesJoined = demo.specialties.filter(Boolean).join(', ');
  const headlineSubject =
    demo.specialties.length > 0
      ? demo.specialties.slice(0, 2).join(isEn ? ' & ' : ' e ').toLowerCase()
      : isEn
        ? 'emotional well-being'
        : 'saúde emocional';

  return {
    siteTitle: `${demo.name} - ${demo.professionalTitle}`,
    name: demo.name,
    title: demo.professionalTitle,
    licenseNumber: demo.specialties[0] || demo.professionalTitle,
    cityState: demo.address || (isEn ? 'Online & in-person therapy' : 'Atendimento online e presencial'),
    officeAddress: demo.address || (isEn ? 'Online & in-person therapy' : 'Atendimento online e presencial'),
    phone: demo.phone,
    displayEmail: demo.email,
    hours: isEn ? 'Mon – Fri · Flexible hours' : 'Seg – Sex · Horários flexíveis',
    sessionLength: isEn ? '50-minute sessions' : 'Sessões de 50 minutos',
    instagram: '',
    education: demo.professionalTitle,
    specialtiesSummary: specialtiesJoined || demo.professionalTitle,
    bio: demo.biography || `${demo.name} — ${demo.professionalTitle}.`,
    clinicalApproach: specialtiesJoined
      ? isEn
        ? `Compassionate care focused on ${specialtiesJoined}.`
        : `Atendimento acolhedor com foco em ${specialtiesJoined}.`
      : isEn
        ? 'Ethical, warm, and individualized therapeutic support.'
        : 'Acompanhamento terapêutico ético, acolhedor e individualizado.',
    heroEyebrow: demo.professionalTitle,
    heroHeadlineStart: isEn ? 'Care for' : 'Cuidado em',
    heroHeadlineHighlight: headlineSubject,
    heroHeadlineEnd: isEn ? 'at your own pace.' : 'no seu ritmo.',
    heroSubtitle:
      demo.biography.length > 260
        ? `${demo.biography.slice(0, 257).trimEnd()}...`
        : demo.biography || `${demo.name} — ${demo.professionalTitle}.`,
    heroPrimaryCta: isEn ? 'Book your session' : 'Agende sua sessão',
    portraitUrl: demo.profilePhoto || '',
  };
}

