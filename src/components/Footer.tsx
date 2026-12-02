import { motion } from 'motion/react';
import { Instagram, Lock, MessageCircle, MessageSquareHeart } from 'lucide-react';
import { WHATSAPP_BASE_URL, WHATSAPP_DISPLAY } from '../data/defaultProfile';
import { PsychologistProfile } from '../types/profile';
import { StaggerGroup, StaggerItem } from './Reveal';

interface FooterProps {
  profile: PsychologistProfile;
  isAdmin: boolean;
  onOpenEditor: () => void;
  onOpenFeedback: () => void;
}

export function Footer({ profile, isAdmin, onOpenEditor, onOpenFeedback }: FooterProps) {
  const instagramHandle = profile.instagram.replace(/^@/, '').trim();
  const isDefaultInstagram =
    !instagramHandle || instagramHandle.toLowerCase() === 'seu.instagram';
  const instagramUrl = isDefaultInstagram
    ? undefined
    : `https://instagram.com/${encodeURIComponent(instagramHandle)}`;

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
                {profile.nome}
              </p>
            </div>
            <p className="mt-1.5 text-sm text-[#D4B07A] tabular-nums">
              Psicóloga Clínica · {profile.crp}
            </p>
            <p className="mt-4 text-xs text-[#8B7F73] max-w-sm leading-relaxed">
              Atendimento psicológico pautado pela ética profissional, acolhimento singular e sigilo
              absoluto.
            </p>
          </StaggerItem>

          {/* Navigation */}
          <StaggerItem className="md:col-span-3">
            <p className="text-xs tracking-[0.12em] text-[#D4B07A] mb-4">Navegação</p>
            <ul className="space-y-2.5 text-sm text-[#B5A89B]">
              {[
                { href: '#inicio', label: 'Início' },
                { href: '#sinais', label: 'Sinais de sobrecarga' },
                { href: '#atendimento', label: 'Atendimento' },
                { href: '#sobre', label: 'Sobre a profissional' },
                { href: '#agendamento', label: 'Agendamento' },
              ].map((link) => (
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
            <p className="text-xs tracking-[0.12em] text-[#D4B07A] mb-4">Contato</p>
            <ul className="space-y-3 text-sm text-[#C2B6A8]">
              <li>
                <motion.a
                  href={WHATSAPP_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ x: 4 }}
                  className="inline-flex items-center gap-2.5 hover:text-[#F5EFE8] transition-colors tabular-nums"
                >
                  <MessageCircle className="w-4 h-4 text-[#D4B07A] shrink-0" />
                  <span>WhatsApp: {WHATSAPP_DISPLAY}</span>
                </motion.a>
              </li>
              <li>
                {instagramUrl ? (
                  <motion.a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ x: 4 }}
                    className="inline-flex items-center gap-2.5 hover:text-[#F5EFE8] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#D4B07A] shrink-0" />
                    <span>Instagram: {profile.instagram}</span>
                  </motion.a>
                ) : (
                  <div className="inline-flex items-center gap-2.5 text-[#9E8F82]">
                    <Instagram className="w-4 h-4 text-[#D4B07A] shrink-0" />
                    <span>Instagram: {profile.instagram}</span>
                  </div>
                )}
              </li>
            </ul>
          </StaggerItem>
        </StaggerGroup>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#786D62]">
          <p>
            © {new Date().getFullYear()} {profile.nome} · Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-5">
            <motion.button
              type="button"
              onClick={onOpenFeedback}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-1.5 text-[#9E8F82] hover:text-[#D4B07A] transition-colors cursor-pointer"
            >
              <MessageSquareHeart className="w-3.5 h-3.5 text-[#D4B07A]" />
              <span>Área de Feedback</span>
            </motion.button>

            {isAdmin && (
              <motion.button
                type="button"
                onClick={onOpenEditor}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1.5 text-[#D4B07A] hover:text-[#F5EFE8] transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>Painel Admin (Conectado)</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
