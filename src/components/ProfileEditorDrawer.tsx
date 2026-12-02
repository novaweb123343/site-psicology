import { ChangeEvent, useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  CheckCircle2,
  Lock,
  LogOut,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_PROFILE } from '../data/defaultProfile';
import { auth, googleProvider, isAuthorizedAdmin } from '../firebase';
import { compressImageToDataUrl } from '../services/clinicProfileService';
import { PsychologistProfile } from '../types/profile';

interface ProfileEditorDrawerProps {
  isOpen: boolean;
  user: User | null;
  authLoading: boolean;
  profile: PsychologistProfile;
  brainFileName?: string;
  onClose: () => void;
  onSaveToFirestore: (nextProfile: PsychologistProfile) => Promise<void>;
  onUploadGlb: (buffer: ArrayBuffer, fileName: string) => void;
  onResetToDefaults: () => Promise<void>;
}

export function ProfileEditorDrawer({
  isOpen,
  user,
  authLoading,
  profile,
  brainFileName,
  onClose,
  onSaveToFirestore,
  onUploadGlb,
  onResetToDefaults,
}: ProfileEditorDrawerProps) {
  const [draft, setDraft] = useState<PsychologistProfile>(profile);
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(profile);
      setAuthError(null);
      setSaveMessage(null);
      setSaveError(null);
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const authorized = isAuthorizedAdmin(user);

  const handleGoogleSignIn = async () => {
    setLoginLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('A janela de login foi fechada antes da conclusão.');
      } else if (message.includes('popup-blocked')) {
        setAuthError('O navegador bloqueou o pop-up do Google. Permita pop-ups e tente novamente.');
      } else {
        setAuthError('Não foi possível autenticar com o Google. Tente novamente.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSwitchGoogleAccount = async () => {
    setLoginLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Não foi possível trocar de conta Google.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAuthError(null);
    setSaveMessage(null);
  };

  const handleImageUpload = async (
    field: 'heroPhotoUrl' | 'aboutPhotoUrl',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 900);
      setDraft((prev) => ({ ...prev, [field]: compressed }));
    } catch {
      setSaveError('Não foi possível processar a imagem selecionada.');
    }
    e.target.value = '';
  };

  const handleGlbUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    onUploadGlb(buffer, file.name);
    e.target.value = '';
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      await onSaveToFirestore(draft);
      setSaveMessage('Alterações salvas no Firebase com sucesso.');
    } catch {
      setSaveError('Erro ao salvar no Firebase. Verifique sua conexão e permissões.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/25 px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Painel Administrativo"
      className="fixed inset-0 z-[80] flex justify-end bg-black/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg h-full bg-[#140F0D] border-l border-[#D4B07A]/25 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#D4B07A]/15 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#D4B07A]">
              <Lock className="w-3.5 h-3.5" />
              <span>Painel Administrativo · Firebase</span>
            </div>
            <h2 className="font-editorial text-2xl text-[#F5EFE8] mt-0.5">
              Gestão do Consultório
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="w-10 h-10 rounded-full border border-[#D4B07A]/20 flex items-center justify-center text-[#C2B6A8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {authLoading ? (
            <div className="py-16 text-center text-sm text-[#B5A89B]">
              Verificando sessão Google...
            </div>
          ) : !user ? (
            /* State 1: Google Sign-In Gate */
            <div className="py-10 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#0B0908] border border-[#D4B07A]/30 flex items-center justify-center mb-5">
                <Lock className="w-6 h-6 text-[#D4B07A]" />
              </div>
              <h3 className="font-editorial text-2xl text-[#F5EFE8]">
                Acesso Exclusivo da Administradora
              </h3>
              <p className="mt-2.5 text-sm text-[#B5A89B] max-w-sm leading-relaxed">
                Entre com a sua conta Google autorizada para editar textos, fotografias, CRP,
                Instagram e configurações do site no Firebase.
              </p>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loginLoading}
                className="mt-7 w-full max-w-xs inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-white text-[#140F0D] text-sm font-medium hover:bg-[#F5EFE8] transition-colors shadow-lg cursor-pointer disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{loginLoading ? 'Conectando...' : 'Entrar com sua conta Google'}</span>
              </button>

              {authError && (
                <p role="alert" className="mt-4 text-xs text-amber-300 max-w-xs">
                  {authError}
                </p>
              )}

              <p className="mt-6 text-[11px] text-[#786D62]">
                Acesso protegido com verificação de administrador autorizado.
              </p>
            </div>
          ) : !authorized ? (
            /* State 2: Authenticated with Unauthorized Google Account */
            <div className="py-10 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#0B0908] border border-amber-400/40 flex items-center justify-center mb-5">
                <ShieldAlert className="w-6 h-6 text-amber-300" />
              </div>
              <h3 className="font-editorial text-2xl text-[#F5EFE8]">
                Acesso Negado
              </h3>
              <p className="mt-2.5 text-sm text-[#B5A89B] max-w-sm leading-relaxed">
                Você conectou com <span className="text-[#F5EFE8]">{user.email}</span>, mas este
                painel é exclusivo da conta administradora autorizada.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3 w-full max-w-xs">
                <button
                  type="button"
                  onClick={handleSwitchGoogleAccount}
                  disabled={loginLoading}
                  className="flex-1 px-5 py-3 rounded-full text-xs font-medium champagne-btn cursor-pointer"
                >
                  Trocar conta Google
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-5 py-3 rounded-full border border-[#D4B07A]/25 text-xs text-[#C2B6A8] hover:text-white cursor-pointer"
                >
                  Sair
                </button>
              </div>
            </div>
          ) : (
            /* State 3: Verified Admin Editor */
            <div className="space-y-5">
              {/* Connected Admin Banner */}
              <div className="rounded-xl bg-[#0B0908] border border-[#D4B07A]/25 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Admin'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full border border-[#D4B07A]/40 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#1B1411] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-[#D4B07A]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#E8D2B0] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D4B07A] shrink-0" />
                      <span>Administradora verificada</span>
                    </p>
                    <p className="text-[11px] text-[#9E8F82] truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D4B07A]/20 text-[11px] text-[#C2B6A8] hover:text-white cursor-pointer shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sair</span>
                </button>
              </div>

              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">Nome da Psicóloga</label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.nome}
                  onChange={(e) => setDraft({ ...draft, nome: e.target.value })}
                  className={inputClass}
                  placeholder={DEFAULT_PROFILE.nome}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#D4B07A] mb-1.5">CRP</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.crp}
                    onChange={(e) => setDraft({ ...draft, crp: e.target.value })}
                    className={inputClass}
                    placeholder="CRP 00/00000"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4B07A] mb-1.5">Instagram</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.instagram}
                    onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
                    className={inputClass}
                    placeholder="@seu.instagram"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">Formação</label>
                <input
                  type="text"
                  maxLength={300}
                  value={draft.formacao}
                  onChange={(e) => setDraft({ ...draft, formacao: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">Especializações</label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={draft.especializacoes}
                  onChange={(e) => setDraft({ ...draft, especializacoes: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">
                  Apresentação pessoal
                </label>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={draft.apresentacao}
                  onChange={(e) => setDraft({ ...draft, apresentacao: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">
                  Abordagem de atendimento
                </label>
                <textarea
                  rows={2}
                  maxLength={800}
                  value={draft.abordagem}
                  onChange={(e) => setDraft({ ...draft, abordagem: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="pt-3 border-t border-[#D4B07A]/15 space-y-3">
                <p className="text-xs text-[#D4B07A]">Fotografias e Modelo 3D (Admin)</p>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#0B0908] border border-[#D4B07A]/25 text-xs text-[#E8D2B0] hover:border-[#D4B07A]/55 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Foto Principal</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('heroPhotoUrl', e)}
                      className="hidden"
                    />
                  </label>

                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#0B0908] border border-[#D4B07A]/25 text-xs text-[#E8D2B0] hover:border-[#D4B07A]/55 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Foto Seção Sobre</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('aboutPhotoUrl', e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#0B0908] border border-[#D4B07A]/25 text-xs text-[#C2B6A8] hover:border-[#D4B07A]/55 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
                  <span className="truncate">
                    {brainFileName
                      ? `Modelo 3D ativo: ${brainFileName}`
                      : 'Definir modelo 3D fixo (.glb / .gltf)'}
                  </span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleGlbUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {saveMessage && (
                <div className="rounded-xl bg-[#0B0908] border border-[#D4B07A]/40 p-3 flex items-center gap-2 text-xs text-[#E8D2B0]">
                  <CheckCircle2 className="w-4 h-4 text-[#D4B07A] shrink-0" />
                  <span>{saveMessage}</span>
                </div>
              )}

              {saveError && (
                <p role="alert" className="text-xs text-amber-300">
                  {saveError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions (only when authorized) */}
        {authorized && (
          <div className="px-6 py-4 border-t border-[#D4B07A]/15 flex items-center justify-between gap-3 bg-[#0B0908]/60">
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                try {
                  await onResetToDefaults();
                  onClose();
                } finally {
                  setSaving(false);
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#9E8F82] hover:text-[#F5EFE8] cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar padrão</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs text-[#C2B6A8] hover:text-white cursor-pointer"
              >
                Fechar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="px-5 py-2.5 rounded-full text-xs font-medium champagne-btn cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Salvando...' : 'Salvar no Firebase'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
