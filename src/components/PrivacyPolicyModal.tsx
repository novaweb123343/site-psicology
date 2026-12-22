import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldCheck, X } from 'lucide-react';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useLanguage } from '../context/LanguageContext';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
  const { lang } = useLanguage();
  const copy = SITE_TRANSLATIONS[lang];
  const privacy = copy.privacyPolicy;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={privacy.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[75] flex items-center justify-center px-4 bg-black/75 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/28 p-6 sm:p-8 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={privacy.closeAria}
              className="absolute top-5 right-5 w-9 h-9 rounded-full border border-[#D4B07A]/20 flex items-center justify-center text-[#C2B6A8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#D4B07A] mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>{privacy.updated}</span>
            </div>

            <h3 className="font-editorial text-2xl sm:text-[28px] text-[#F5EFE8] font-medium">
              {privacy.title}
            </h3>

            <div className="mt-4 space-y-3.5 text-sm text-[#C2B6A8] leading-relaxed">
              {privacy.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#D4B07A]/14 flex items-center justify-between gap-4">
              <span className="text-[11px] text-[#8B7F73]">{copy.demoCredit}</span>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-full text-xs font-medium champagne-btn cursor-pointer"
              >
                {privacy.closeBtn}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

