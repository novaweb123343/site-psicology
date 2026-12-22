export const ADMIN_EMAIL = 'novawebstudio.br@gmail.com';
export const ADMIN_EMAILS = ['novawebstudio.br@gmail.com'] as const;

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((allowed) => allowed.toLowerCase() === normalized);
}

export const ALLOWED_SESSION_FORMATS = [
  'Online (Brasil e exterior)',
  'Presencial',
] as const;

export const ALLOWED_DAY_TIMES = [
  'Manhã',
  'Tarde',
  'Noite',
  'Horário flexível',
] as const;

export const APPOINTMENT_STATUSES = [
  'new',
  'contacted',
  'scheduled',
  'archived',
] as const;

export type SessionFormat = (typeof ALLOWED_SESSION_FORMATS)[number];
export type PreferredDayTime = (typeof ALLOWED_DAY_TIMES)[number];
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface ClinicProfile {
  siteTitle: string;
  name: string;
  title: string;
  licenseNumber: string;
  cityState: string;
  officeAddress: string;
  phone: string;
  displayEmail: string;
  hours: string;
  sessionLength: string;
  instagram: string;
  education: string;
  specialtiesSummary: string;
  bio: string;
  clinicalApproach: string;
  heroEyebrow: string;
  heroHeadlineStart: string;
  heroHeadlineHighlight: string;
  heroHeadlineEnd: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  portraitUrl: string;
  brainModelUrl?: string;
}

export interface AppointmentRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  sessionFormat: SessionFormat;
  preferredDayTime: PreferredDayTime;
  psychologistSlug?: string;
  status: AppointmentStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export const FIELD_LIMITS = {
  siteTitle: 120,
  name: 100,
  title: 80,
  licenseNumber: 120,
  cityState: 100,
  officeAddress: 200,
  phone: 30,
  displayEmail: 150,
  hours: 100,
  sessionLength: 80,
  instagram: 80,
  education: 240,
  specialtiesSummary: 400,
  bio: 1200,
  clinicalApproach: 600,
  heroEyebrow: 120,
  heroHeadlineStart: 80,
  heroHeadlineHighlight: 80,
  heroHeadlineEnd: 80,
  heroSubtitle: 500,
  heroPrimaryCta: 60,
  portraitUrl: 500,
  brainModelUrl: 500,
  fullName: 100,
  email: 150,
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > FIELD_LIMITS.portraitUrl) return false;
  return /^https:\/\/.*/.test(trimmed) || /^\/[a-zA-Z0-9_\-./]+$/.test(trimmed);
}
