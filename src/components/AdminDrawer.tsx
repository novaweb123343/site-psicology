import { ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Inbox,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { SITE_TRANSLATIONS } from '../config/translations';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_CLINIC_PROFILE } from '../data/defaultProfile';
import {
  StorageUploadError,
  deleteAppointment,
  listAppointments,
  saveClinicProfile,
  updateAppointmentStatus,
  uploadPortraitToStorage,
} from '../services/clinicProfileService';
import {
  ADMIN_EMAIL,
  APPOINTMENT_STATUSES,
  AppointmentRecord,
  AppointmentStatus,
  ClinicProfile,
  FIELD_LIMITS,
  isSafeUrl,
} from '../types/profile';

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ClinicProfile;
  onProfileSaved: (next: ClinicProfile) => void;
  hasCustomBrain: boolean;
  onSelectBrainFile: (file: File) => void;
  focusPhotoSignal?: number;
}

type TabKey = 'profile' | 'appointments' | 'security';

interface ServerStatus {
  serverReady: boolean;
  emailProxyConfigured: boolean;
  captchaConfigured: boolean;
}

const STATUS_BADGE_CLASSES: Record<AppointmentStatus, string> = {
  new: 'border-[#D4B07A]/50 bg-[#D4B07A]/15 text-[#F3E2C7]',
  contacted: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  scheduled: 'border-emerald-400/45 bg-emerald-400/12 text-emerald-200',
  archived: 'border-[#8B7F73]/40 bg-[#1B1411] text-[#9E8F82]',
};

export function AdminDrawer({
  isOpen,
  onClose,
  profile,
  onProfileSaved,
  hasCustomBrain,
  onSelectBrainFile,
  focusPhotoSignal = 0,
}: AdminDrawerProps) {
  const { user, authReady, isAdmin, authError, signInWithGoogle, signOut } = useAuth();
  const { lang } = useLanguage();
  const adminCopy = SITE_TRANSLATIONS[lang].admin;
  const bookingCopy = SITE_TRANSLATIONS[lang].booking;

  const [tab, setTab] = useState<TabKey>('profile');
  const [draft, setDraft] = useState<ClinicProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [showStorageRuleHint, setShowStorageRuleHint] = useState(false);
  const [highlightPhoto, setHighlightPhoto] = useState(false);
  const photoBlockRef = useRef<HTMLDivElement | null>(null);

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [apptsError, setApptsError] = useState<string | null>(null);

  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    if (!isOpen || !isAdmin || focusPhotoSignal === 0) return;
    setTab('profile');
    setHighlightPhoto(true);
    const scrollTimer = window.setTimeout(() => {
      photoBlockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    const clearTimer = window.setTimeout(() => {
      setHighlightPhoto(false);
    }, 2200);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [isOpen, isAdmin, focusPhotoSignal]);

  const loadAppts = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAppts(true);
    setApptsError(null);
    try {
      const items = await listAppointments();
      setAppointments(items);
    } catch {
      setApptsError(adminCopy.apptsLoadError);
    } finally {
      setLoadingAppts(false);
    }
  }, [isAdmin, adminCopy.apptsLoadError]);

  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    if (tab === 'appointments') {
      void loadAppts();
    }
    if (tab === 'security') {
      fetch('/api/config/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && typeof data === 'object') {
            setServerStatus(data as ServerStatus);
          }
        })
        .catch(() => setServerStatus(null));
    }
  }, [isOpen, isAdmin, tab, loadAppts]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    if (!isSafeUrl(draft.portraitUrl)) {
      setSaveError(adminCopy.invalidPortraitUrl);
      return;
    }

    setSaving(true);
    try {
      const saved = await saveClinicProfile(draft);
      onProfileSaved(saved);
      setSaveMessage(adminCopy.saveSuccess);
    } catch {
      setSaveError(adminCopy.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch {
      setApptsError(adminCopy.statusUpdateError);
    }
  };

  const handleDeleteAppt = async (id: string) => {
    try {
      await deleteAppointment(id);
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    } catch {
      setApptsError(adminCopy.deleteError);
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError(null);
    setShowStorageRuleHint(false);
    setSaveMessage(null);
    setUploadingPhoto(true);

    try {
      const uploadedUrl = await uploadPortraitToStorage(file);
      const nextProfile: ClinicProfile = { ...draft, portraitUrl: uploadedUrl };
      setDraft(nextProfile);
      const saved = await saveClinicProfile(nextProfile);
      onProfileSaved(saved);
      setSaveMessage(adminCopy.photoSavedLive);
    } catch (error) {
      if (error instanceof StorageUploadError) {
        setPhotoError(error.message);
        setShowStorageRuleHint(error.needsRulesSetup);
      } else {
        setPhotoError(adminCopy.photoSaveError);
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResetPhoto = () => {
    setPhotoError(null);
    setShowStorageRuleHint(false);
    setDraft((prev) => ({ ...prev, portraitUrl: DEFAULT_CLINIC_PROFILE.portraitUrl }));
  };

  const handleBrainUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectBrainFile(file);
    }
    e.target.value = '';
  };

  const inputClass =
    'w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/22 px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]';

  const dateLocale = lang === 'en' ? 'en-US' : 'pt-BR';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={adminCopy.dialogAria}
      className="fixed inset-0 z-[90] flex justify-end"
    >
      {/* Solid translucent overlay without backdrop-blur over WebGL */}
      <button
        type="button"
        aria-label={adminCopy.closeOverlayAria}
        onClick={onClose}
        className="fixed inset-0 bg-[#050403]/82 cursor-default"
      />

      <aside className="relative z-10 w-full max-w-xl h-full bg-[#0E0B09] border-l border-[#D4B07A]/25 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#D4B07A]/16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#140F0D] border border-[#D4B07A]/35 flex items-center justify-center text-[#D4B07A]">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl text-[#F7F1EA] font-medium leading-none">
                {adminCopy.title}
              </h2>
              <p className="mt-1 text-xs text-[#9E8F82]">
                {isAdmin
                  ? adminCopy.connectedAs(user?.email || '')
                  : adminCopy.restrictedHint}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={adminCopy.closeAria}
            className="w-9 h-9 rounded-lg border border-[#D4B07A]/20 text-[#C2B6A8] hover:text-white hover:border-[#D4B07A]/50 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="flex-1 flex items-center justify-center text-sm text-[#9E8F82]">
            {adminCopy.checkingSession}
          </div>
        ) : !user ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#140F0D] border border-[#D4B07A]/30 flex items-center justify-center text-[#D4B07A] mb-5">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="font-editorial text-3xl text-[#F7F1EA] font-medium">
              {adminCopy.signInTitle}
            </h3>
            <p className="mt-2.5 text-sm text-[#B5A89B] max-w-sm leading-relaxed">
              {adminCopy.signInBody}
            </p>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="mt-6 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-medium champagne-btn cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>{adminCopy.signInBtn}</span>
            </button>
            {authError && (
              <p className="mt-4 text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}
          </div>
        ) : !isAdmin ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <p className="font-editorial text-2xl text-[#F7F1EA] font-medium">
              {adminCopy.unauthorizedTitle}
            </p>
            <p className="mt-2 text-sm text-[#B5A89B] max-w-sm">
              {adminCopy.unauthorizedPrefix}{' '}
              <span className="text-[#E8D2B0]">{user.email}</span>{' '}
              {adminCopy.unauthorizedMiddle}{' '}
              <span className="text-[#E8D2B0]">{ADMIN_EMAIL}</span>.
            </p>
            <button
              type="button"
              onClick={signOut}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D4B07A]/35 text-sm text-[#E8D2B0] hover:border-[#D4B07A] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{adminCopy.signOutBtn}</span>
            </button>
          </div>
        ) : (
          <>
            {/* Multi-demo platform shortcut */}
            <div className="px-6 pt-3 pb-2 border-b border-[#D4B07A]/12 bg-[#140F0D]/60">
              <Link
                to="/admin"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0908] border border-[#D4B07A]/40 text-xs font-medium text-[#F3E2C7] hover:border-[#F3E2C7] transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-[#D4B07A]" />
                <span>
                  {lang === 'en'
                    ? 'Manage Psychologist Demos (/admin)'
                    : 'Gerenciar Demonstrações de Psicólogas (/admin)'}
                </span>
              </Link>
            </div>

            {/* Navigation Tabs */}
            <div className="px-6 pt-4 pb-3 border-b border-[#D4B07A]/14 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {(
                  [
                    { key: 'profile', label: adminCopy.tabs.profile },
                    { key: 'appointments', label: adminCopy.tabs.appointments },
                    { key: 'security', label: adminCopy.tabs.security },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      tab === item.key
                        ? 'bg-[#D4B07A] text-[#140F0D]'
                        : 'text-[#C2B6A8] hover:text-[#F5EFE8] bg-[#140F0D] border border-[#D4B07A]/15'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={signOut}
                title={adminCopy.signOutShort}
                className="inline-flex items-center gap-1.5 text-xs text-[#9E8F82] hover:text-[#E8D2B0] cursor-pointer px-2 py-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{adminCopy.signOutShort}</span>
              </button>
            </div>

            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/22 p-4 space-y-2">
                    <label className="block text-xs text-[#E8D2B0] font-medium">
                      {adminCopy.siteTitleLabel}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.siteTitle}
                      value={draft.siteTitle}
                      onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })}
                      placeholder={adminCopy.siteTitlePlaceholder}
                      className={inputClass}
                    />
                    <p className="text-[11px] text-[#9E8F82]">{adminCopy.siteTitleHint}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.name}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.name}
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.title}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.title}
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.licenseNumber}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.licenseNumber}
                        value={draft.licenseNumber}
                        onChange={(e) => setDraft({ ...draft, licenseNumber: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.cityState}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.cityState}
                        value={draft.cityState}
                        onChange={(e) => setDraft({ ...draft, cityState: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.phone}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.phone}
                        value={draft.phone}
                        onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.displayEmail}
                      </label>
                      <input
                        type="email"
                        required
                        maxLength={FIELD_LIMITS.displayEmail}
                        value={draft.displayEmail}
                        onChange={(e) => setDraft({ ...draft, displayEmail: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.hours}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.hours}
                        value={draft.hours}
                        onChange={(e) => setDraft({ ...draft, hours: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#D4B07A] mb-1.5">
                        {adminCopy.labels.instagram}
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.instagram}
                        value={draft.instagram}
                        onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.officeAddress}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.officeAddress}
                      value={draft.officeAddress}
                      onChange={(e) => setDraft({ ...draft, officeAddress: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div
                    ref={photoBlockRef}
                    className={`rounded-2xl bg-[#140F0D] border p-4 space-y-3 transition-colors duration-300 ${
                      highlightPhoto ? 'border-[#F3E2C7] ring-1 ring-[#D4B07A]/60' : 'border-[#D4B07A]/22'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs text-[#E8D2B0] font-medium">
                        {adminCopy.labels.photoTitle}
                      </label>
                      {draft.portraitUrl !== DEFAULT_CLINIC_PROFILE.portraitUrl && (
                        <button
                          type="button"
                          onClick={handleResetPhoto}
                          className="inline-flex items-center gap-1 text-[11px] text-[#9E8F82] hover:text-[#E8D2B0] cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{adminCopy.labels.resetPhoto}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#0B0908] border border-[#D4B07A]/25 shrink-0">
                        {isSafeUrl(draft.portraitUrl) && draft.portraitUrl ? (
                          <img
                            src={draft.portraitUrl}
                            alt={adminCopy.labels.photoTitle}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#786D62]">
                            <Camera className="w-5 h-5" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-2">
                        <label
                          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            uploadingPhoto
                              ? 'bg-[#0B0908] border-[#D4B07A]/25 text-[#9E8F82] pointer-events-none'
                              : 'bg-[#0B0908] border-[#D4B07A]/45 text-[#F3E2C7] hover:border-[#F3E2C7]'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
                          <span>
                            {uploadingPhoto
                              ? adminCopy.labels.uploadingPhoto
                              : adminCopy.labels.uploadPhoto}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoUpload}
                            disabled={uploadingPhoto}
                            className="hidden"
                          />
                        </label>
                        <p className="text-[11px] text-[#9E8F82]">
                          {adminCopy.labels.uploadHint}
                        </p>
                      </div>
                    </div>

                    {photoError && (
                      <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 space-y-2 text-xs text-amber-200">
                        <p>{photoError}</p>
                        {showStorageRuleHint && (
                          <p className="text-[11px] text-[#D7C9BA] leading-relaxed">
                            {adminCopy.labels.storageRuleHintLead}{' '}
                            <strong>Storage → Rules</strong>
                            {adminCopy.labels.storageRuleHintTail}{' '}
                            <code>{ADMIN_EMAIL}</code>.
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] text-[#9E8F82] mb-1">
                        {adminCopy.labels.photoUrlFallback}
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.portraitUrl}
                        value={draft.portraitUrl}
                        onChange={(e) => setDraft({ ...draft, portraitUrl: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.heroEyebrow}
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.heroEyebrow}
                      value={draft.heroEyebrow}
                      onChange={(e) => setDraft({ ...draft, heroEyebrow: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.heroSubtitle}
                    </label>
                    <textarea
                      rows={3}
                      maxLength={FIELD_LIMITS.heroSubtitle}
                      value={draft.heroSubtitle}
                      onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.bio}
                    </label>
                    <textarea
                      rows={4}
                      maxLength={FIELD_LIMITS.bio}
                      value={draft.bio}
                      onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.education}
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.education}
                      value={draft.education}
                      onChange={(e) => setDraft({ ...draft, education: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.specialtiesSummary}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={FIELD_LIMITS.specialtiesSummary}
                      value={draft.specialtiesSummary}
                      onChange={(e) => setDraft({ ...draft, specialtiesSummary: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4B07A] mb-1.5">
                      {adminCopy.labels.clinicalApproach}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={FIELD_LIMITS.clinicalApproach}
                      value={draft.clinicalApproach}
                      onChange={(e) => setDraft({ ...draft, clinicalApproach: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  {saveMessage && (
                    <p className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-lg px-3 py-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{saveMessage}</span>
                    </p>
                  )}
                  {saveError && (
                    <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-2">
                      {saveError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium champagne-btn cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? adminCopy.savingBtn : adminCopy.saveBtn}</span>
                  </button>
                </form>
              )}

              {tab === 'appointments' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#9E8F82]">{adminCopy.appointmentsNote}</p>
                    <button
                      type="button"
                      onClick={loadAppts}
                      disabled={loadingAppts}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#140F0D] border border-[#D4B07A]/25 text-xs text-[#E8D2B0] hover:border-[#D4B07A] cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingAppts ? 'animate-spin' : ''}`} />
                      <span>{adminCopy.refreshBtn}</span>
                    </button>
                  </div>

                  {apptsError && (
                    <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-2">
                      {apptsError}
                    </p>
                  )}

                  {loadingAppts && appointments.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#9E8F82]">
                      {adminCopy.loadingAppts}
                    </p>
                  ) : appointments.length === 0 ? (
                    <div className="py-12 flex flex-col items-center text-center">
                      <Inbox className="w-8 h-8 text-[#D4B07A]/60 mb-3" />
                      <p className="text-sm text-[#C2B6A8]">{adminCopy.noAppts}</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {appointments.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/18 p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-medium text-sm text-[#F7F1EA]">{item.fullName}</p>
                              <p className="text-xs text-[#B5A89B] mt-0.5">{item.email}</p>
                              <p className="text-xs text-[#9E8F82] tabular-nums">{item.phone}</p>
                            </div>
                            <span
                              className={`text-[11px] px-2.5 py-1 rounded-full border whitespace-nowrap ${STATUS_BADGE_CLASSES[item.status]}`}
                            >
                              {adminCopy.statusLabels[item.status]}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2 text-[11px] text-[#C2B6A8]">
                            <span className="px-2.5 py-1 rounded-lg bg-[#0B0908] border border-[#D4B07A]/12">
                              {bookingCopy.sessionFormatLabels[item.sessionFormat] ||
                                item.sessionFormat}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-[#0B0908] border border-[#D4B07A]/12">
                              {bookingCopy.dayTimeLabels[item.preferredDayTime] ||
                                item.preferredDayTime}
                            </span>
                            {item.createdAt && (
                              <span className="px-2.5 py-1 rounded-lg bg-[#0B0908] border border-[#D4B07A]/12">
                                {item.createdAt.toLocaleDateString(dateLocale)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D4B07A]/10">
                            <select
                              aria-label={adminCopy.statusAria}
                              value={item.status}
                              onChange={(e) =>
                                handleStatusChange(item.id, e.target.value as AppointmentStatus)
                              }
                              className="rounded-lg bg-[#0B0908] border border-[#D4B07A]/22 px-2.5 py-1.5 text-xs text-[#F5EFE8] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]"
                            >
                              {APPOINTMENT_STATUSES.map((st) => (
                                <option key={st} value={st} className="bg-[#0B0908]">
                                  {adminCopy.statusLabels[st]}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => handleDeleteAppt(item.id)}
                              aria-label={adminCopy.deleteAria}
                              className="inline-flex items-center gap-1 text-xs text-[#9E8F82] hover:text-rose-300 cursor-pointer px-2 py-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{adminCopy.deleteBtn}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'security' && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-[#E8D2B0]">
                      <ShieldCheck className="w-4 h-4 text-[#D4B07A]" />
                      <h3 className="text-sm font-medium">{adminCopy.securityTitle}</h3>
                    </div>
                    <p className="text-xs text-[#B5A89B] leading-relaxed">
                      {adminCopy.securityBody}
                    </p>
                    <div className="pt-2 space-y-2 text-xs">
                      <div className="flex items-center justify-between py-2 border-b border-[#D4B07A]/10">
                        <span className="text-[#C2B6A8]">{adminCopy.serverActiveLabel}</span>
                        <span className="text-emerald-300">
                          {serverStatus?.serverReady ? adminCopy.active : adminCopy.checking}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-[#D4B07A]/10">
                        <span className="text-[#C2B6A8]">{adminCopy.emailKeyLabel}</span>
                        <span
                          className={
                            serverStatus?.emailProxyConfigured
                              ? 'text-emerald-300'
                              : 'text-amber-300'
                          }
                        >
                          {serverStatus?.emailProxyConfigured
                            ? adminCopy.configured
                            : adminCopy.pending}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-[#C2B6A8]">{adminCopy.captchaKeyLabel}</span>
                        <span
                          className={
                            serverStatus?.captchaConfigured
                              ? 'text-emerald-300'
                              : 'text-[#9E8F82]'
                          }
                        >
                          {serverStatus?.captchaConfigured
                            ? adminCopy.configured
                            : adminCopy.optional}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-5 space-y-3">
                    <h3 className="text-sm font-medium text-[#E8D2B0]">{adminCopy.brainTitle}</h3>
                    <p className="text-xs text-[#B5A89B] leading-relaxed">
                      {adminCopy.brainBody}
                    </p>
                    <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B0908] border border-[#D4B07A]/35 text-xs text-[#E8D2B0] hover:border-[#E8D2B0] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
                      <span>
                        {hasCustomBrain ? adminCopy.replaceGlb : adminCopy.uploadGlb}
                      </span>
                      <input
                        type="file"
                        accept=".glb,.gltf"
                        onChange={handleBrainUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

