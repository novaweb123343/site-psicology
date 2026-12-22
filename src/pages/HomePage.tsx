import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { DemoTemplate } from '../components/DemoTemplate';
import { SITE_TRANSLATIONS, resolveLocalizedProfile } from '../config/translations';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_CLINIC_PROFILE } from '../data/defaultProfile';
import { subscribeClinicProfile } from '../services/clinicProfileService';
import { ClinicProfile } from '../types/profile';

const AdminDrawer = lazy(() =>
  import('../components/AdminDrawer').then((m) => ({ default: m.AdminDrawer }))
);

export function HomePage() {
  const { isAdmin } = useAuth();
  const { lang } = useLanguage();
  const copy = SITE_TRANSLATIONS[lang];

  const [profile, setProfile] = useState<ClinicProfile>(DEFAULT_CLINIC_PROFILE);
  const displayProfile = resolveLocalizedProfile(profile, lang);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminMounted, setAdminMounted] = useState(false);
  const [focusPhotoSignal, setFocusPhotoSignal] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeClinicProfile((remote) => {
      setProfile(remote);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const nextTitle = displayProfile.siteTitle?.trim() || copy.meta.title;
    document.title = nextTitle;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', nextTitle);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', copy.meta.description);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', copy.meta.description);
  }, [displayProfile.siteTitle, copy.meta.title, copy.meta.description]);

  const openAdmin = useCallback(() => {
    setAdminMounted(true);
    setAdminOpen(true);
  }, []);

  const openAdminPhoto = useCallback(() => {
    setAdminMounted(true);
    setAdminOpen(true);
    setFocusPhotoSignal((prev) => prev + 1);
  }, []);

  return (
    <>
      <DemoTemplate
        profile={displayProfile}
        isAdmin={isAdmin}
        isDemoMode={false}
        brainModelUrl={profile.brainModelUrl}
        onEditPhoto={openAdminPhoto}
        onOpenAdminOverride={openAdmin}
        showIntro={true}
      />
      {adminMounted && (
        <Suspense fallback={null}>
          <AdminDrawer
            isOpen={adminOpen}
            onClose={() => setAdminOpen(false)}
            profile={profile}
            onProfileSaved={setProfile}
            focusPhotoSignal={focusPhotoSignal}
          />
        </Suspense>
      )}
    </>
  );
}
