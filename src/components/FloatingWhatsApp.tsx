import { motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { WHATSAPP_BASE_URL } from '../data/defaultProfile';

export function FloatingWhatsApp() {
  const prefilled = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
    'Olá! Gostaria de obter informações sobre o agendamento de atendimento psicológico.'
  )}`;

  return (
    <motion.a
      href={prefilled}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar pelo WhatsApp"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#18120F] border border-[#D4B07A]/45 text-[#F5EFE8] shadow-xl hover:border-[#E8D2B0] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B07A]"
    >
      <span className="relative flex items-center justify-center w-7 h-7 rounded-full champagne-btn shrink-0">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[#E8D2B0] gpu-breath"
        />
        <MessageCircle className="relative z-10 w-4 h-4 text-[#140F0D]" />
      </span>
      <span className="hidden sm:inline text-xs font-medium tracking-wide text-[#E8D2B0] whitespace-nowrap">
        WhatsApp
      </span>
    </motion.a>
  );
}
