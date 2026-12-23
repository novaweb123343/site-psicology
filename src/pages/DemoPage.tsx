import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, EyeOff, Loader2, ShieldAlert } from 'lucide-react';
import { DemoTemplate } from '../components/DemoTemplate';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getBrainModelUrl } from '../services/clinicProfileService';
import { getPsychologistBySlug } from '../services/psychologistService';
import { PsychologistDemo, psychologistToClinicProfile } from '../types/psychologist';

export function DemoPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAdmin, authReady } = useAuth();
  const { lang, setLang } = useLanguage();

  const [demo, setDemo] = useState<PsychologistDemo | null>(null);
  const [brainModelUrl, setBrainModelUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestedLang = searchParams.get('lang')?.toLowerCase();

  // Demos always open in English by default unless ?lang=pt is explicitly requested
  useEffect(() => {
    const targetLang = requestedLang === 'pt' ? 'pt' : 'en';
    setLang(targetLang, false);
  }, [slug, requestedLang, setLang]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setDemo(null);

    const fetchDemo = async () => {
      try {
        const [result, sharedBrainUrl] = await Promise.all([
          getPsychologistBySlug(slug),
          getBrainModelUrl(),
        ]);
        if (!active) return;
        setDemo(result);
        setBrainModelUrl(sharedBrainUrl);
      } catch {
        if (!active) return;
        setError('Não foi possível carregar esta demonstração agora.');
      } finally {
        if (active) setLoading(false);
      }
    };

    if (authReady) {
      void fetchDemo();
    }

    return () => {
      active = false;
    };
  }, [slug, authReady, isAdmin]);

  useEffect(() => {
    if (!demo) {
      if (!loading) {
        document.title = 'Demonstração não encontrada';
      }
      return;
    }

    const title = `${demo.name} - ${demo.professionalTitle}`;
    document.title = title;

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const description =
      demo.biography.slice(0, 155) || `${demo.name} — ${demo.professionalTitle}.`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
  }, [demo, loading]);

  if (loading || !authReady) {
    return (
      <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] flex flex-col items-center justify-center px-6 text-center">
        <Loader2 className="w-8 h-8 text-[#D4B07A] animate-spin mb-4" />
        <p className="font-editorial text-2xl text-[#F7F1EA]">
          {lang === 'en' ? 'Loading preview...' : 'Carregando demonstração...'}
        </p>
        <p className="mt-1.5 text-xs text-[#9E8F82]">
          {lang === 'en'
            ? 'Preparing this exclusive presentation.'
            : 'Buscando os dados exclusivos desta profissional.'}
        </p>
      </div>
    );
  }

  if (error || !demo) {
    return (
      <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#140F0D] border border-[#D4B07A]/30 flex items-center justify-center text-[#D4B07A] mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#F7F1EA]">
          {lang === 'en' ? 'Demo unavailable' : 'Demonstração indisponível'}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#B5A89B] max-w-md leading-relaxed">
          {error ||
            (lang === 'en'
              ? 'This link does not exist or this presentation has been disabled.'
              : 'O endereço acessado não existe ou esta demonstração foi desativada pela administração.')}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium champagne-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'en' ? 'Go home' : 'Ir para o início'}</span>
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium bg-[#140F0D] border border-[#D4B07A]/35 text-[#E8D2B0] hover:border-[#D4B07A]"
            >
              <span>{lang === 'en' ? 'Open Admin Panel' : 'Abrir Painel Admin'}</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const profile = psychologistToClinicProfile(demo, lang);

  const disabledBanner =
    demo.status === 'disabled' && isAdmin ? (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#1B1411]/95 border border-amber-400/45 text-xs text-amber-200 shadow-2xl">
        <EyeOff className="w-3.5 h-3.5 shrink-0" />
        <span>Prévia privada: esta demonstração está desativada para visitantes.</span>
        <Link
          to="/admin"
          className="underline text-[#F3E2C7] hover:text-white whitespace-nowrap ml-1"
        >
          Gerenciar
        </Link>
      </div>
    ) : null;

  return (
    <DemoTemplate
      profile={profile}
      isAdmin={isAdmin}
      isDemoMode={true}
      psychologistSlug={demo.slug}
      customSpecialties={demo.specialties}
      primaryColor={demo.primaryColor}
      secondaryColor={demo.secondaryColor}
      brainModelUrl={brainModelUrl}
      showIntro={false}
      banner={disabledBanner}
      onOpenAdminOverride={() => navigate('/admin')}
      onEditPhoto={isAdmin ? () => navigate('/admin') : undefined}
    />
  );
}
