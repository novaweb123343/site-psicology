import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';
import { createAppointment } from '../services/clinicProfileService';
import {
  ALLOWED_DAY_TIMES,
  ALLOWED_SESSION_FORMATS,
  ClinicProfile,
  EMAIL_REGEX,
  FIELD_LIMITS,
  PreferredDayTime,
  SessionFormat,
} from '../types/profile';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

const DISPOSABLE_DOMAINS = new Set([
  'tempmail.com',
  'temp-mail.org',
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'throwawaymail.com',
  'trashmail.com',
  'sharklasers.com',
  'fakeinbox.com',
]);

const COOLDOWN_KEY = 'novaweb_booking_last_submit_at';
const COOLDOWN_MS = SITE_CONFIG.booking.cooldownHours * 60 * 60 * 1000;

interface FormValues {
  fullName: string;
  email: string;
  confirmEmail: string;
  phone: string;
  sessionFormat: SessionFormat;
  preferredDayTime: string;
  botcheck: boolean;
}

function formatBRPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

const INITIAL_VALUES: FormValues = {
  fullName: '',
  email: '',
  confirmEmail: '',
  phone: '',
  sessionFormat: ALLOWED_SESSION_FORMATS[0],
  preferredDayTime: '',
  botcheck: false,
};

export function BookingSection({
  profile,
  psychologistSlug,
}: {
  profile: ClinicProfile;
  psychologistSlug?: string;
}) {
  const { lang } = useLanguage();
  const booking = SITE_TRANSLATIONS[lang].booking;
  const clinician = profile;

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (values.botcheck) {
      setConfirmed(true);
      return;
    }

    const fullName = values.fullName.trim();
    const email = values.email.trim().toLowerCase();
    const confirmEmail = values.confirmEmail.trim().toLowerCase();
    const phone = values.phone.trim();
    const domain = email.split('@')[1] || '';

    if (fullName.length < 2) {
      setErrorMsg(booking.errors.fullName);
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setErrorMsg(booking.errors.email);
      return;
    }
    if (email !== confirmEmail) {
      setErrorMsg(booking.errors.confirmEmail);
      return;
    }
    if (DISPOSABLE_DOMAINS.has(domain)) {
      setErrorMsg(booking.errors.disposable);
      return;
    }
    if (phone.length < 8) {
      setErrorMsg(booking.errors.phone);
      return;
    }
    if (!ALLOWED_DAY_TIMES.includes(values.preferredDayTime as PreferredDayTime)) {
      setErrorMsg(booking.errors.time);
      return;
    }

    try {
      const lastStr = localStorage.getItem(COOLDOWN_KEY);
      const lastTs = lastStr ? Number(lastStr) : 0;
      if (lastTs && Date.now() - lastTs < COOLDOWN_MS) {
        const remainingMin = Math.ceil((COOLDOWN_MS - (Date.now() - lastTs)) / 60000);
        setErrorMsg(booking.errors.cooldown(remainingMin));
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    setSubmitting(true);
    try {
      // 1) Save securely in Firestore so it appears immediately inside Painel Admin
      await createAppointment({
        fullName,
        email,
        phone,
        sessionFormat: values.sessionFormat,
        preferredDayTime: values.preferredDayTime as PreferredDayTime,
        psychologistSlug,
      });

      // 2) Call server-side proxy (WEB3FORMS_ACCESS_KEY never leaves server)
      const proxyRes = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          confirmEmail,
          phone,
          sessionFormat: values.sessionFormat,
          preferredDayTime: values.preferredDayTime,
          botcheck: values.botcheck,
        }),
      });

      if (!proxyRes.ok) {
        const payload = (await proxyRes.json().catch(() => null)) as { error?: string } | null;
        if (proxyRes.status === 429 && payload?.error) {
          setErrorMsg(payload.error);
          return;
        }
      }

      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }

      setValues(INITIAL_VALUES);
      setConfirmed(true);
    } catch {
      setErrorMsg(booking.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  const inputBaseClass =
    'w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/20 px-4 py-3.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] transition-colors focus:outline-none focus:ring-1 focus:ring-[#D4B07A]';

  return (
    <section id="consultation" className="relative bg-[#0B0908] py-24 md:py-32 overflow-x-clip">
      <div className="editorial-divider mb-24 md:mb-28 -mt-24 md:-mt-32" />

      {/* Dual Continuous Rotating Ambient Halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-1/4 w-[460px] h-[460px] rounded-full border border-dashed border-[#D4B07A]/18 gpu-spin-slow"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]/70" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-12 w-[320px] h-[320px] rounded-full border border-[#D4B07A]/14 gpu-spin-rev-slow"
      />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Coluna esquerda: Convite e contato */}
          <div className="lg:col-span-5">
            <StaggerGroup stagger={0.09} delayChildren={0.04}>
              <StaggerItem>
                <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-4">
                  {booking.eyebrow}
                </p>
              </StaggerItem>
            </StaggerGroup>

            <ScrollFormText
              as="h2"
              text={booking.headline}
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.1] mb-6"
              style={{
                fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)',
                textWrap: 'balance',
              }}
            />

            <ScrollFormText
              as="p"
              text={booking.subtitle}
              className="text-[15px] md:text-base leading-relaxed text-[#C2B6A8] mb-8"
            />

            <StaggerGroup
              stagger={0.1}
              delayChildren={0.14}
              className="border-t border-[#D4B07A]/16 pt-6 space-y-5"
            >
              <StaggerItem y={16}>
                <div className="space-y-2.5">
                  <p className="text-xs tracking-[0.1em] text-[#D4B07A]">{booking.directContact}</p>
                  <a
                    href={`mailto:${clinician.displayEmail}`}
                    className="flex items-center gap-2.5 text-sm text-[#F5EFE8] hover:text-[#E8D2B0] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#D4B07A] shrink-0" />
                    <span>{clinician.displayEmail}</span>
                  </a>
                  <a
                    href={`tel:${clinician.phone.replace(/\D/g, '')}`}
                    className="flex items-center gap-2.5 text-sm text-[#F5EFE8] hover:text-[#E8D2B0] transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#D4B07A] shrink-0" />
                    <span>{clinician.phone}</span>
                  </a>
                </div>
              </StaggerItem>

              <StaggerItem y={16}>
                <div className="space-y-1.5">
                  <p className="text-xs tracking-[0.1em] text-[#D4B07A]">{booking.serviceDetails}</p>
                  <p className="inline-flex items-start gap-2 text-sm text-[#F5EFE8]">
                    <MapPin className="w-3.5 h-3.5 text-[#D4B07A] shrink-0 mt-1" />
                    <span>{clinician.officeAddress}</span>
                  </p>
                  <p className="flex items-center gap-2 text-xs text-[#9E8F82]">
                    <Clock className="w-3.5 h-3.5 text-[#D4B07A] shrink-0" />
                    <span>
                      {clinician.hours} · {clinician.sessionLength}
                    </span>
                  </p>
                </div>
              </StaggerItem>
            </StaggerGroup>
          </div>

          {/* Coluna direita: Formulário seguro conectado ao Firestore + Proxy Backend */}
          <div className="lg:col-span-7">
            <Reveal delay={0.12}>
              <div
                data-cursor="card"
                className="relative rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/22 hover:border-[#D4B07A]/40 transition-colors duration-300 p-6 sm:p-9 md:p-10 shadow-2xl overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#F3E2C7]/75 to-transparent gpu-sheen"
                />

                {confirmed ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/12 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="font-editorial text-3xl text-[#F7F1EA] font-medium">
                      {booking.confirmationTitle}
                    </h3>
                    <p className="text-sm text-[#C2B6A8] max-w-md mx-auto leading-relaxed">
                      {booking.confirmationMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmed(false)}
                      className="mt-2 inline-flex items-center px-6 py-2.5 rounded-full border border-[#D4B07A]/35 text-xs text-[#E8D2B0] hover:border-[#D4B07A] cursor-pointer"
                    >
                      {booking.backToForm}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-6">
                      <h3 className="font-editorial text-2xl text-[#F7F1EA] font-medium">
                        {booking.formTitle}
                      </h3>
                    </div>

                    {/* Honeypot oculto */}
                    <input
                      type="checkbox"
                      name="botcheck"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      checked={values.botcheck}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, botcheck: e.target.checked }))
                      }
                      style={{ display: 'none' }}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* 1. Nome completo */}
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="appointment-fullname"
                          className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                        >
                          {booking.fullNameLabel} <span className="text-[#D4B07A]">*</span>
                        </label>
                        <input
                          id="appointment-fullname"
                          name="full_name"
                          type="text"
                          required
                          autoComplete="name"
                          maxLength={FIELD_LIMITS.fullName}
                          value={values.fullName}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, fullName: e.target.value }))
                          }
                          placeholder={booking.fullNamePlaceholder}
                          className={inputBaseClass}
                        />
                      </div>

                      {/* 2. E-mail */}
                      <div>
                        <label
                          htmlFor="appointment-email"
                          className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                        >
                          {booking.emailLabel} <span className="text-[#D4B07A]">*</span>
                        </label>
                        <input
                          id="appointment-email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={FIELD_LIMITS.email}
                          value={values.email}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder={booking.emailPlaceholder}
                          className={inputBaseClass}
                        />
                      </div>

                      {/* 3. Confirmar e-mail */}
                      <div>
                        <label
                          htmlFor="appointment-confirm-email"
                          className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                        >
                          {booking.confirmEmailLabel} <span className="text-[#D4B07A]">*</span>
                        </label>
                        <input
                          id="appointment-confirm-email"
                          name="confirm_email"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={FIELD_LIMITS.email}
                          value={values.confirmEmail}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, confirmEmail: e.target.value }))
                          }
                          placeholder={booking.confirmEmailPlaceholder}
                          className={inputBaseClass}
                        />
                      </div>

                      {/* 4. Telefone / WhatsApp */}
                      <div>
                        <label
                          htmlFor="appointment-phone"
                          className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                        >
                          {booking.phoneLabel} <span className="text-[#D4B07A]">*</span>
                        </label>
                        <input
                          id="appointment-phone"
                          name="phone"
                          type="tel"
                          required
                          inputMode="tel"
                          autoComplete="tel"
                          maxLength={FIELD_LIMITS.phone}
                          value={values.phone}
                          onChange={(e) =>
                            setValues((prev) => ({
                              ...prev,
                              phone: lang === 'pt' ? formatBRPhone(e.target.value) : e.target.value.slice(0, FIELD_LIMITS.phone),
                            }))
                          }
                          placeholder={booking.phonePlaceholder}
                          className={`${inputBaseClass} tabular-nums`}
                        />
                      </div>

                      {/* 5. Melhor horário */}
                      <div>
                        <label
                          htmlFor="appointment-time"
                          className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                        >
                          {booking.timeLabel} <span className="text-[#D4B07A]">*</span>
                        </label>
                        <select
                          id="appointment-time"
                          name="preferred_day_time"
                          required
                          value={values.preferredDayTime}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, preferredDayTime: e.target.value }))
                          }
                          className={`${inputBaseClass} ${
                            !values.preferredDayTime ? 'text-[#786D62]' : 'text-[#F5EFE8]'
                          }`}
                        >
                          <option value="">{booking.timePlaceholder}</option>
                          {ALLOWED_DAY_TIMES.map((time) => (
                            <option
                              key={time}
                              value={time}
                              className="bg-[#140F0D] text-[#F5EFE8]"
                            >
                              {booking.dayTimeLabels[time]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* 6. Formato da sessão */}
                      <div className="sm:col-span-2">
                        <span className="block text-xs tracking-wide text-[#E6DDD3] mb-2">
                          {booking.formatLabel} <span className="text-[#D4B07A]">*</span>
                        </span>
                        <div
                          role="group"
                          aria-label={booking.formatAria}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-xl bg-[#0B0908] border border-[#D4B07A]/20"
                        >
                          {ALLOWED_SESSION_FORMATS.map((option) => {
                            const active = values.sessionFormat === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() =>
                                  setValues((prev) => ({ ...prev, sessionFormat: option }))
                                }
                                aria-pressed={active}
                                className={`relative py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'text-[#140F0D]'
                                    : 'text-[#C2B6A8] hover:text-[#F5EFE8]'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="appointment-format-pill"
                                    transition={{
                                      type: 'spring',
                                      stiffness: 360,
                                      damping: 28,
                                    }}
                                    className="absolute inset-0 rounded-lg bg-[#D4B07A]"
                                  />
                                )}
                                <span className="relative z-10">
                                  {booking.sessionFormatLabels[option]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="mt-5 text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-xl px-4 py-3 leading-relaxed">
                        {errorMsg}
                      </p>
                    )}

                    <div className="mt-7">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-3 px-7 py-4 rounded-full text-sm md:text-[15px] font-medium champagne-btn whitespace-nowrap cursor-pointer disabled:opacity-60"
                      >
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>{submitting ? booking.submittingLabel : booking.submitLabel}</span>
                      </button>
                      <p className="mt-3 text-center text-xs text-[#9E8F82] leading-relaxed">
                        {booking.privacyNote}
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
