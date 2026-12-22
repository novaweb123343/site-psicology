import { motion } from 'motion/react';
import { Clock, Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { ClinicProfile } from '../types/profile';
import { StaggerGroup, StaggerItem } from './Reveal';

interface FooterProps {
  profile: ClinicProfile;
  onOpenPrivacy: () => void;
}

export function Footer({ profile, onOpenPrivacy }: FooterProps) {
  const { lang } = useLanguage();
  const copy = SITE_TRANSLATIONS[lang];
  const { nav, demoCredit, footer, homeLabel } = copy;
  const clinician = profile;
  const instagramHandle = clinician.instagram.replace(/^@/, '').trim();
  const instagramUrl = instagramHandle
    ? `https://instagram.com/${encodeURIComponent(instagramHandle)}`
    : undefined;

  return (
    <footer className="relative bg-[#080605] border-t border-[#D4B07A]/16 pt-14 pb-10 overflow-hidden">
      <div className="editorial-divider -mt-14 mb-14" />

      <div className="max-w-6xl mx-auto px-6">
        <StaggerGroup
          stagger={0.1}
          delayChildren={0.04}
          className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#D4B07A]/12"
        >
          {/* Identity */}
          <StaggerItem className="md:col-span-5">
            <div className="flex items-center gap-3">
              <svg
                width="26"
                height="26"
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                className="shrink-0 text-[#D4B07A] gpu-spin-slow"
              >
                <circle
                  cx="18"
                  cy="18"
                  r="16.5"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeOpacity="0.55"
                  strokeDasharray="3 3"
                />
                <path
                  d="M18 8.5V27.5M12.5 13C12.5 17.5 14.8 19.8 18 19.8C21.2 19.8 23.5 17.5 23.5 13"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              <p className="font-editorial text-2xl text-[#F5EFE8] font-medium">
                {clinician.name}
              </p>
            </div>
            <p className="mt-1.5 text-sm text-[#D4B07A] tabular-nums">
              {clinician.title} · {clinician.licenseNumber}
            </p>
            <p className="mt-4 text-xs text-[#8B7F73] max-w-sm leading-relaxed">
              {footer.description}
            </p>
          </StaggerItem>

          {/* Navigation */}
          <StaggerItem className="md:col-span-3">
            <p className="text-xs tracking-[0.12em] text-[#D4B07A] mb-4">{footer.navTitle}</p>
            <ul className="space-y-2.5 text-sm text-[#B5A89B]">
              <li>
                <motion.a
                  href="#home"
                  whileHover={{ x: 4 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className="inline-block hover:text-[#F5EFE8] transition-colors"
                >
                  {homeLabel}
                </motion.a>
              </li>
              {nav.map((link) => (
                <li key={link.href}>
                  <motion.a
                    href={link.href}
                    whileHover={{ x: 4 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="inline-block hover:text-[#F5EFE8] transition-colors"
                  >
                    {link.label}
                  </motion.a>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Contact */}
          <StaggerItem className="md:col-span-4">
            <p className="text-xs tracking-[0.12em] text-[#D4B07A] mb-4">{footer.contactTitle}</p>
            <ul className="space-y-3 text-sm text-[#C2B6A8]">
              <li>
                <motion.a
                  href={`mailto:${clinician.displayEmail}`}
                  whileHover={{ x: 4 }}
                  className="inline-flex items-center gap-2.5 hover:text-[#F5EFE8] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#D4B07A] shrink-0" />
                  <span>{clinician.displayEmail}</span>
                </motion.a>
              </li>
              <li>
                <motion.a
                  href={`tel:${clinician.phone.replace(/\D/g, '')}`}
                  whileHover={{ x: 4 }}
                  className="inline-flex items-center gap-2.5 hover:text-[#F5EFE8] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#D4B07A] shrink-0" />
                  <span>{clinician.phone}</span>
                </motion.a>
              </li>
              {instagramUrl && (
                <li>
                  <motion.a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ x: 4 }}
                    className="inline-flex items-center gap-2.5 hover:text-[#F5EFE8] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#D4B07A] shrink-0" />
                    <span>{clinician.instagram}</span>
                  </motion.a>
                </li>
              )}
              <li className="inline-flex items-start gap-2.5 text-[#B5A89B] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#D4B07A] shrink-0 mt-0.5" />
                <span>{clinician.officeAddress}</span>
              </li>
              <li className="inline-flex items-center gap-2.5 text-[#9E8F82]">
                <Clock className="w-4 h-4 text-[#D4B07A] shrink-0" />
                <span>{clinician.hours}</span>
              </li>
            </ul>
          </StaggerItem>
        </StaggerGroup>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#786D62]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>
              © {new Date().getFullYear()} {clinician.name} · {footer.rights}
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-[#D4B07A]/30">
              •
            </span>
            <p className="text-[#9E8F82]/85">{demoCredit}</p>
          </div>

          <motion.button
            type="button"
            onClick={onOpenPrivacy}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-1.5 text-[#9E8F82] hover:text-[#D4B07A] transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#D4B07A]" />
            <span>{footer.privacyBtn}</span>
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
