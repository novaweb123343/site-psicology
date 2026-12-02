import { FormEvent, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, MessageSquareHeart, X } from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlockAdmin: () => void;
}

const ADMIN_TRIGGER_CODE = 'admin26';

export function FeedbackModal({ isOpen, onClose, onUnlockAdmin }: FeedbackModalProps) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const resetAndClose = () => {
    setName('');
    setMessage('');
    setSubmitted(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setName('');
        setMessage('');
        setSubmitted(false);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const checkSecretCode = (value: string): boolean => {
    if (value.trim().toLowerCase() === ADMIN_TRIGGER_CODE) {
      setName('');
      setMessage('');
      setSubmitted(false);
      onClose();
      onUnlockAdmin();
      return true;
    }
    return false;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (checkSecretCode(message) || checkSecretCode(name)) {
      return;
    }
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Área de Feedback"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[75] flex items-center justify-center px-4 bg-black/75 backdrop-blur-xs"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/28 p-6 sm:p-8 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Fechar feedback"
              className="absolute top-5 right-5 w-9 h-9 rounded-full border border-[#D4B07A]/20 flex items-center justify-center text-[#C2B6A8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#D4B07A] mb-2">
              <MessageSquareHeart className="w-4 h-4" />
              <span>Sua opinião importa</span>
            </div>

            <h3 className="font-editorial text-2xl sm:text-[26px] text-[#F5EFE8] font-medium">
              Enviar feedback
            </h3>

            {submitted ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-[#0B0908] border border-[#D4B07A]/40 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6 text-[#D4B07A]" />
                </div>
                <p className="font-editorial text-xl text-[#F5EFE8]">
                  Obrigado pelo seu feedback
                </p>
                <p className="mt-2 text-sm text-[#B5A89B] leading-relaxed">
                  Sua mensagem foi registrada com carinho e contribui para um atendimento cada vez
                  mais acolhedor.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-6 px-6 py-2.5 rounded-full text-xs font-medium champagne-btn cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <p className="text-xs sm:text-sm text-[#B5A89B] leading-relaxed">
                  Conte como foi sua experiência navegando pelo espaço ou deixe uma sugestão sobre
                  o atendimento.
                </p>

                <div>
                  <label htmlFor="feedback-name" className="block text-xs text-[#D4B07A] mb-1.5">
                    Nome (opcional)
                  </label>
                  <input
                    id="feedback-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setName(val);
                      checkSecretCode(val);
                    }}
                    placeholder="Como prefere ser chamado(a)"
                    className="w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/22 px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]"
                  />
                </div>

                <div>
                  <label htmlFor="feedback-message" className="block text-xs text-[#D4B07A] mb-1.5">
                    Seu feedback
                  </label>
                  <textarea
                    id="feedback-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMessage(val);
                      checkSecretCode(val);
                    }}
                    placeholder="Escreva aqui sua impressão, elogio ou sugestão..."
                    className="w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/22 px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A] resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-4 py-2 text-xs text-[#C2B6A8] hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full text-xs font-medium champagne-btn cursor-pointer"
                  >
                    Enviar feedback
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
