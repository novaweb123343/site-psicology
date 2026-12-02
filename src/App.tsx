import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AboutSection } from './components/AboutSection';
import { AmbientGoldParticles } from './components/AmbientGoldParticles';
import { BookingSection } from './components/BookingSection';
import { BrainSection } from './components/BrainSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IntroCurtain } from './components/IntroCurtain';
import { LuxuryCursor } from './components/LuxuryCursor';
import { Navbar } from './components/Navbar';
import { PeopleSection } from './components/PeopleSection';
import { SpecialtiesSection } from './components/SpecialtiesSection';
import { TherapySection } from './components/TherapySection';
import { UnitsSection } from './components/UnitsSection';

const FeedbackModal = lazy(() =>
  import('./components/FeedbackModal').then((m) => ({ default: m.FeedbackModal }))
);
const ProfileEditorDrawer = lazy(() =>
  import('./components/ProfileEditorDrawer').then((m) => ({ default: m.ProfileEditorDrawer }))
);
import { DEFAULT_PROFILE } from './data/defaultProfile';
import { auth, isAuthorizedAdmin } from './firebase';
import {
  compressImageToDataUrl,
  fetchClinicProfile,
  saveClinicProfile,
} from './services/clinicProfileService';
import { PsychologistProfile } from './types/profile';
import { loadCustomBrainGlb, saveCustomBrainGlb } from './utils/brainStorage';

export default function App() {
  const [profile, setProfile] = useState<PsychologistProfile>(DEFAULT_PROFILE);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [brainModelBuffer, setBrainModelBuffer] = useState<ArrayBuffer | null>(null);
  const [brainFileName, setBrainFileName] = useState<string>('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMounted, setEditorMounted] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMounted, setFeedbackMounted] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [introMounted, setIntroMounted] = useState(true);

  const openFeedback = useCallback(() => {
    setFeedbackMounted(true);
    setFeedbackOpen(true);
  }, []);

  const openEditor = useCallback(() => {
    setEditorMounted(true);
    setEditorOpen(true);
  }, []);

  const handleRevealStart = useCallback(() => setHeroRevealed(true), []);
  const handleIntroComplete = useCallback(() => setIntroMounted(false), []);

  const isAdmin = isAuthorizedAdmin(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    fetchClinicProfile()
      .then((remote) => {
        if (remote) {
          setProfile(remote);
        }
      })
      .catch(() => {
        // Keep default editorial profile if remote doc is not yet created
      });

    loadCustomBrainGlb().then((stored) => {
      if (stored) {
        setBrainModelBuffer(stored.buffer);
        setBrainFileName(stored.fileName);
      }
    });
  }, []);

  const handleSaveProfile = async (nextProfile: PsychologistProfile) => {
    if (!user || !isAuthorizedAdmin(user)) {
      throw new Error('Unauthorized admin action');
    }
    const saved = await saveClinicProfile(nextProfile, user.uid);
    setProfile(saved);
  };

  const handleInlinePhotoUpload = async (
    field: 'heroPhotoUrl' | 'aboutPhotoUrl',
    file: File
  ) => {
    if (!user || !isAuthorizedAdmin(user)) return;
    const compressed = await compressImageToDataUrl(file, 900);
    const next = { ...profile, [field]: compressed };
    const saved = await saveClinicProfile(next, user.uid);
    setProfile(saved);
  };

  const handleUploadGlb = async (buffer: ArrayBuffer, fileName: string) => {
    if (!user || !isAuthorizedAdmin(user)) return;
    setBrainModelBuffer(buffer);
    setBrainFileName(fileName);
    await saveCustomBrainGlb(buffer, fileName);
  };

  const handleResetToDefaults = async () => {
    if (!user || !isAuthorizedAdmin(user)) return;
    const saved = await saveClinicProfile(DEFAULT_PROFILE, user.uid);
    setProfile(saved);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] overflow-x-clip">
        {introMounted && (
          <IntroCurtain
            brandName={profile.nome}
            onRevealStart={handleRevealStart}
            onComplete={handleIntroComplete}
          />
        )}
        <AmbientGoldParticles />
        <LuxuryCursor />
        <Navbar
          brandName={profile.nome}
          isAdmin={isAdmin}
          onOpenEditor={openEditor}
        />

        <motion.main
          initial={false}
          animate={
            heroRevealed
              ? { scale: 1, opacity: 1 }
              : { scale: 1.03, opacity: 0.72 }
          }
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroSection
            heroPhotoUrl={profile.heroPhotoUrl}
            psychologistName={profile.nome}
            isAdmin={isAdmin}
            onUploadHeroPhoto={(file) => handleInlinePhotoUpload('heroPhotoUrl', file)}
          />

          <BrainSection modelBuffer={brainModelBuffer} />

          <SpecialtiesSection />

          <TherapySection />

          <PeopleSection onOpenFeedback={openFeedback} />

          <AboutSection
            profile={profile}
            isAdmin={isAdmin}
            onOpenEditor={openEditor}
            onUploadAboutPhoto={(file) => handleInlinePhotoUpload('aboutPhotoUrl', file)}
          />

          <UnitsSection />

          <BookingSection />
        </motion.main>

        <Footer
          profile={profile}
          isAdmin={isAdmin}
          onOpenEditor={openEditor}
          onOpenFeedback={openFeedback}
        />

        <FloatingWhatsApp />

        {feedbackMounted && (
          <Suspense fallback={null}>
            <FeedbackModal
              isOpen={feedbackOpen}
              onClose={() => setFeedbackOpen(false)}
              onUnlockAdmin={openEditor}
            />
          </Suspense>
        )}

        {editorMounted && (
          <Suspense fallback={null}>
            <ProfileEditorDrawer
              isOpen={editorOpen}
              user={user}
              authLoading={authLoading}
              profile={profile}
              brainFileName={brainFileName}
              onClose={() => setEditorOpen(false)}
              onSaveToFirestore={handleSaveProfile}
              onUploadGlb={handleUploadGlb}
              onResetToDefaults={handleResetToDefaults}
            />
          </Suspense>
        )}
      </div>
    </ErrorBoundary>
  );
}
