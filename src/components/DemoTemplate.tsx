import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { AboutSection } from './AboutSection';
import { AmbientGoldParticles } from './AmbientGoldParticles';
import { BookingSection } from './BookingSection';
import { BrainSection } from './BrainSection';
import { Footer } from './Footer';
import { HeroSection } from './HeroSection';
import { IntroCurtain } from './IntroCurtain';
import { LuxuryCursor } from './LuxuryCursor';
import { Navbar } from './Navbar';
import { PeopleSection } from './PeopleSection';
import { SpecialtiesSection } from './SpecialtiesSection';
import { TherapySection } from './TherapySection';
import { UnitsSection } from './UnitsSection';
import { ClinicProfile } from '../types/profile';
import { buildThemeStyle } from '../utils/themeColors';
import { loadSavedBrainModel, saveBrainModel } from '../utils/brainStorage';

const PrivacyPolicyModal = lazy(() =>
  import('./PrivacyPolicyModal').then((m) => ({ default: m.PrivacyPolicyModal }))
);

const embeddedBrainModules = import.meta.glob('/src/assets/models/*.{glb,gltf}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const EMBEDDED_BRAIN_URL = Object.values(embeddedBrainModules)[0];

interface DemoTemplateProps {
  profile: ClinicProfile;
  isAdmin: boolean;
  isDemoMode?: boolean;
  psychologistSlug?: string;
  customSpecialties?: string[];
  primaryColor?: string;
  secondaryColor?: string;
  brainModelUrl?: string;
  onEditPhoto?: () => void;
  onOpenAdminOverride?: () => void;
  showIntro?: boolean;
  banner?: React.ReactNode;
}

export function DemoTemplate({
  profile,
  isAdmin,
  isDemoMode = false,
  psychologistSlug,
  customSpecialties,
  primaryColor,
  secondaryColor,
  brainModelUrl,
  onEditPhoto,
  onOpenAdminOverride,
  showIntro = true,
  banner,
}: DemoTemplateProps) {
  const navigate = useNavigate();
  const [heroRevealed, setHeroRevealed] = useState(!showIntro);
  const [introMounted, setIntroMounted] = useState(showIntro);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyMounted, setPrivacyMounted] = useState(false);
  const [brainBuffer, setBrainBuffer] = useState<ArrayBuffer | null>(null);
  const [liveBrainUrl, setLiveBrainUrl] = useState<string | undefined>(brainModelUrl);

  useEffect(() => {
    setLiveBrainUrl(brainModelUrl);
  }, [brainModelUrl]);

  useEffect(() => {
    let active = true;
    const syncLocalBrain = () => {
      loadSavedBrainModel().then((buf) => {
        if (active) {
          setBrainBuffer(buf);
        }
      });
    };
    syncLocalBrain();

    const onUpdated = (event: Event) => {
      const custom = event as CustomEvent<{ url?: string }>;
      if (custom.detail && typeof custom.detail.url === 'string') {
        setLiveBrainUrl(custom.detail.url);
      }
      syncLocalBrain();
    };
    window.addEventListener('brain-model-updated', onUpdated);

    return () => {
      active = false;
      window.removeEventListener('brain-model-updated', onUpdated);
    };
  }, []);

  const handleSelectBrainFile = useCallback(async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      setBrainBuffer(buf);
      await saveBrainModel(buf);
    } catch {
      // Ignore unreadable file errors; BrainCanvas surfaces status if invalid
    }
  }, []);

  const openPrivacy = useCallback(() => {
    setPrivacyMounted(true);
    setPrivacyOpen(true);
  }, []);

  const handleOpenAdmin = useCallback(() => {
    if (onOpenAdminOverride) {
      onOpenAdminOverride();
    } else {
      navigate('/admin');
    }
  }, [navigate, onOpenAdminOverride]);

  const handleRevealStart = useCallback(() => setHeroRevealed(true), []);
  const handleIntroComplete = useCallback(() => setIntroMounted(false), []);

  const themeStyle = isDemoMode ? buildThemeStyle(primaryColor, secondaryColor) : undefined;

  return (
    <div
      style={themeStyle}
      className="min-h-screen bg-[#0B0908] text-[#F5EFE8] overflow-x-clip"
    >
      {introMounted && (
        <IntroCurtain
          brandName={profile.name}
          onRevealStart={handleRevealStart}
          onComplete={handleIntroComplete}
        />
      )}
      <AmbientGoldParticles />
      <LuxuryCursor />
      {banner}
      <Navbar profile={profile} isAdmin={isAdmin} onOpenAdmin={handleOpenAdmin} />

      <motion.main
        initial={false}
        animate={heroRevealed ? { scale: 1, opacity: 1 } : { scale: 1.03, opacity: 0.72 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <HeroSection
          profile={profile}
          isAdmin={isAdmin}
          isDemoMode={isDemoMode}
          onEditPhoto={onEditPhoto}
        />
        <BrainSection
          modelUrl={liveBrainUrl?.trim() || EMBEDDED_BRAIN_URL}
          modelBuffer={brainBuffer}
          onSelectBrainFile={isAdmin ? handleSelectBrainFile : undefined}
        />
        <SpecialtiesSection
          customSpecialties={isDemoMode ? customSpecialties : undefined}
          clinicianName={isDemoMode ? profile.name : undefined}
        />
        <TherapySection />
        <PeopleSection />
        <AboutSection
          profile={profile}
          isAdmin={isAdmin}
          isDemoMode={isDemoMode}
          onEditPhoto={onEditPhoto}
        />
        <UnitsSection profile={profile} />
        <BookingSection profile={profile} psychologistSlug={psychologistSlug} />
      </motion.main>

      <Footer profile={profile} onOpenPrivacy={openPrivacy} />

      {privacyMounted && (
        <Suspense fallback={null}>
          <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
