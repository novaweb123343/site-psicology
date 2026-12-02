import { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Lock, Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  isAdmin: boolean;
  onOpenEditor: () => void;
}

export function Navbar({ brandName, isAdmin, onOpenEditor }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 24,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const displayBrand =
    brandName && brandName !== 'Nome da Psicóloga' ? brandName : 'Psicologia Clínica';

  const navLinks = [
    { href: '#sinais', label: 'Sinais' },
    { href: '#atendimento', label: 'Atendimento' },
    { href: '#sobre', label: 'Sobre' },
    { href: '#agendamento', label: 'Agendamento' },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#0B0908]/92 border-b border-[#D4B07A]/15 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#0B0908]/90 to-transparent border-b border-transparent'
      }`}
    >
      {/* Prominent Golden Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 z-[60] h-[3.5px] bg-[#1C140E]/75 pointer-events-none"
      >
        <motion.div
          style={{
            scaleX: smoothProgress,
            transformOrigin: '0% 50%',
          }}
          className="relative h-full w-full bg-gradient-to-r from-[#9E7840] via-[#D4B07A] to-[#FFF2DC] shadow-[0_0_16px_rgba(232,210,176,0.9)]"
        />
      </div>

      <div className="max-w-6xl mx-auto px-6 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <motion.a
          href="#inicio"
          whileHover={{ x: 2 }}
          className="flex items-center gap-3 text-[#F5EFE8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B07A] rounded-sm"
        >
          <svg
            width="28"
            height="28"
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
              strokeOpacity="0.65"
              strokeDasharray="3 3"
            />
            <path
              d="M18 8.5V27.5M12.5 13C12.5 17.5 14.8 19.8 18 19.8C21.2 19.8 23.5 17.5 23.5 13"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-editorial text-xl md:text-[22px] font-medium tracking-wide truncate max-w-[200px] sm:max-w-[260px]">
            {displayBrand}
          </span>
        </motion.a>

        {/* Zone 2: Concise Single-Line Nav Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-normal text-[#C2B6A8]"
        >
          {navLinks.map((item) => (
            <motion.a
              key={item.href}
              href={item.href}
              whileHover={{ y: -1.5 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              className="relative py-1 hover:text-[#F5EFE8] transition-colors duration-200 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#D4B07A] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:text-[#F5EFE8]"
            >
              {item.label}
            </motion.a>
          ))}
        </nav>

        {/* Zone 3: Primary Action + Discreet Admin Access */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.a
            href="#agendamento"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs md:text-sm font-medium rounded-full champagne-btn whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D2B0]"
          >
            Agende sua consulta
          </motion.a>

          {isAdmin && (
            <motion.button
              type="button"
              onClick={onOpenEditor}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Abrir Painel Admin (Conectado)"
              title="Painel Admin (Conectado)"
              className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-10 rounded-full border border-[#D4B07A]/75 bg-[#1B1411] text-[#E8D2B0] shadow-[0_0_14px_rgba(212,176,122,0.22)] text-xs font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B07A]"
            >
              <Lock className="w-3.5 h-3.5 text-[#D4B07A] shrink-0" />
              <span className="sm:hidden">Admin</span>
              <span className="hidden sm:inline">Painel Admin · Ativo</span>
            </motion.button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#E8D2B0] hover:text-white rounded-lg border border-[#D4B07A]/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B07A]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu móvel"
          className="md:hidden px-6 pb-6 pt-2 bg-[#0B0908]/98 border-t border-[#D4B07A]/12 flex flex-col gap-3"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-base text-[#C2B6A8] hover:text-[#F5EFE8] border-b border-[#D4B07A]/10 transition-colors"
            >
              {item.label}
            </a>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEditor();
              }}
              className="py-2.5 text-left text-base text-[#D4B07A] hover:text-[#F5EFE8] border-b border-[#D4B07A]/10 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Painel Admin (Conectado)</span>
            </button>
          )}
          <a
            href="#agendamento"
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex items-center justify-center px-6 py-3 text-sm font-medium rounded-full champagne-btn whitespace-nowrap"
          >
            Agende sua consulta
          </a>
        </nav>
      )}
    </header>
  );
}
