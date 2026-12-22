import { SITE_CONFIG } from '../config/siteConfig';
import { ClinicProfile } from '../types/profile';

export const DEFAULT_CLINIC_PROFILE: ClinicProfile = {
  siteTitle: SITE_CONFIG.meta.title,
  name: SITE_CONFIG.clinician.name,
  title: SITE_CONFIG.clinician.title,
  licenseNumber: SITE_CONFIG.clinician.licenseNumber,
  cityState: SITE_CONFIG.clinician.cityState,
  officeAddress: SITE_CONFIG.clinician.officeAddress,
  phone: SITE_CONFIG.clinician.phone,
  displayEmail: SITE_CONFIG.clinician.displayEmail,
  hours: SITE_CONFIG.clinician.hours,
  sessionLength: SITE_CONFIG.clinician.sessionLength,
  instagram: SITE_CONFIG.clinician.instagram,
  education: SITE_CONFIG.clinician.education,
  specialtiesSummary: SITE_CONFIG.clinician.specialtiesSummary,
  bio: SITE_CONFIG.clinician.bio,
  clinicalApproach: SITE_CONFIG.clinician.clinicalApproach,
  heroEyebrow: SITE_CONFIG.hero.eyebrow,
  heroHeadlineStart: SITE_CONFIG.hero.headlineStart,
  heroHeadlineHighlight: SITE_CONFIG.hero.headlineHighlight,
  heroHeadlineEnd: SITE_CONFIG.hero.headlineEnd,
  heroSubtitle: SITE_CONFIG.hero.subtitle,
  heroPrimaryCta: SITE_CONFIG.hero.primaryCta,
  portraitUrl: SITE_CONFIG.images.heroPortrait,
};
