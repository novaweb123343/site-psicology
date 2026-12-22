import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { PsychologistFormModal } from '../components/PsychologistFormModal';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CLINIC_PROFILE } from '../data/defaultProfile';
import {
  StorageUploadError,
  deleteAppointment,
  listAppointments,
  loadClinicProfile,
  saveClinicProfile,
  updateAppointmentStatus,
  uploadPortraitToStorage,
} from '../services/clinicProfileService';
import {
  createPsychologist,
  deletePsychologist,
  listPsychologists,
  setPsychologistStatus,
  updatePsychologist,
} from '../services/psychologistService';
import {
  ADMIN_EMAIL,
  APPOINTMENT_STATUSES,
  AppointmentRecord,
  AppointmentStatus,
  ClinicProfile,
  FIELD_LIMITS,
  isSafeUrl,
} from '../types/profile';
import { PsychologistDemo, PsychologistInput } from '../types/psychologist';
import { saveBrainModel } from '../utils/brainStorage';

type AdminTab = 'psychologists' | 'main-profile' | 'appointments' | 'security';

interface ServerStatus {
  serverReady: boolean;
  emailProxyConfigured: boolean;
  captchaConfigured: boolean;
}

const APPT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  new: 'Nova',
  contacted: 'Contatada',
  scheduled: 'Agendada',
  archived: 'Arquivada',
};

const APPT_STATUS_CLASSES: Record<AppointmentStatus, string> = {
  new: 'border-[#D4B07A]/50 bg-[#D4B07A]/15 text-[#F3E2C7]',
  contacted: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  scheduled: 'border-emerald-400/45 bg-emerald-400/12 text-emerald-200',
  archived: 'border-[#8B7F73]/40 bg-[#1B1411] text-[#9E8F82]',
};

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter((w) => w.length > 0 && !['dr', 'dr.', 'dra', 'dra.'].includes(w.toLowerCase()))
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'PS'
  );
}

export function AdminPage() {
  const { user, authReady, isAdmin, authError, signInWithGoogle, signOut } = useAuth();

  const [tab, setTab] = useState<AdminTab>('psychologists');

  // Psychologists CRUD state
  const [psychologists, setPsychologists] = useState<PsychologistDemo[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDemo, setEditingDemo] = useState<PsychologistDemo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PsychologistDemo | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Main profile (/) state
  const [mainProfile, setMainProfile] = useState<ClinicProfile>(DEFAULT_CLINIC_PROFILE);
  const [savingMain, setSavingMain] = useState(false);
  const [uploadingMainPhoto, setUploadingMainPhoto] = useState(false);
  const [mainMsg, setMainMsg] = useState<string | null>(null);
  const [mainErr, setMainErr] = useState<string | null>(null);

  // Appointments state
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [apptsError, setApptsError] = useState<string | null>(null);

  // Security & server status state
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  useEffect(() => {
    document.title = 'Painel Administrativo | Demonstrações para Psicólogas';
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const fetchPsychologists = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingList(true);
    setListError(null);
    try {
      const items = await listPsychologists(300);
      setPsychologists(items);
    } catch {
      setListError(
        'Não foi possível carregar as psicólogas cadastradas. Verifique se as regras do Firestore foram publicadas.'
      );
    } finally {
      setLoadingList(false);
    }
  }, [isAdmin]);

  const fetchAppointments = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAppts(true);
    setApptsError(null);
    try {
      const items = await listAppointments();
      setAppointments(items);
    } catch {
      setApptsError('Não foi possível carregar as solicitações agora.');
    } finally {
      setLoadingAppts(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'psychologists') {
      void fetchPsychologists();
    } else if (tab === 'main-profile') {
      void loadClinicProfile().then(setMainProfile);
    } else if (tab === 'appointments') {
      void fetchAppointments();
    } else if (tab === 'security') {
      fetch('/api/config/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && typeof d === 'object') setServerStatus(d as ServerStatus);
        })
        .catch(() => setServerStatus(null));
    }
  }, [isAdmin, tab, fetchPsychologists, fetchAppointments]);

  const existingSlugs = useMemo(
    () => new Set(psychologists.map((p) => p.slug)),
    [psychologists]
  );

  const filteredPsychologists = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return psychologists;
    return psychologists.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.professionalTitle.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
    );
  }, [psychologists, searchTerm]);

  const publishedCount = useMemo(
    () => psychologists.filter((p) => p.status === 'published').length,
    [psychologists]
  );

  const handleCopyLink = async (slug: string) => {
    const url = `${window.location.origin}/demo/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      showToast('Link copiado para a área de transferência!');
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 2200);
    } catch {
      showToast(`Copie manualmente: ${url}`);
    }
  };

  const handleSavePsychologist = async (payload: PsychologistInput, editingSlug?: string) => {
    if (editingSlug) {
      const updated = await updatePsychologist(editingSlug, payload);
      setPsychologists((prev) =>
        prev.map((item) => (item.slug === editingSlug ? { ...item, ...updated } : item))
      );
      showToast(`Demonstração de ${updated.name} atualizada!`);
    } else {
      const created = await createPsychologist(payload, existingSlugs);
      setPsychologists((prev) => [created, ...prev]);
      showToast(`Demonstração criada em /demo/${created.slug}!`);
    }
  };

  const handleToggleStatus = async (demo: PsychologistDemo) => {
    const nextStatus = demo.status === 'published' ? 'disabled' : 'published';
    try {
      await setPsychologistStatus(demo.slug, nextStatus);
      setPsychologists((prev) =>
        prev.map((item) => (item.slug === demo.slug ? { ...item, status: nextStatus } : item))
      );
      showToast(
        nextStatus === 'published'
          ? `${demo.name} está ativa e publicada.`
          : `${demo.name} foi desativada para visitantes.`
      );
    } catch {
      setListError('Não foi possível alterar o status da demonstração.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePsychologist(deleteTarget.slug);
      setPsychologists((prev) => prev.filter((item) => item.slug !== deleteTarget.slug));
      showToast(`Demonstração "${deleteTarget.name}" excluída.`);
      setDeleteTarget(null);
    } catch {
      setListError('Não foi possível excluir a demonstração agora.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveMainProfile = async (e: FormEvent) => {
    e.preventDefault();
    setMainMsg(null);
    setMainErr(null);
    if (!isSafeUrl(mainProfile.portraitUrl)) {
      setMainErr('URL da foto deve começar com https:// ou /');
      return;
    }
    setSavingMain(true);
    try {
      const saved = await saveClinicProfile(mainProfile);
      setMainProfile(saved);
      setMainMsg('Página principal atualizada em tempo real!');
    } catch {
      setMainErr('Não foi possível salvar a página principal.');
    } finally {
      setSavingMain(false);
    }
  };

  const handleMainPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMainErr(null);
    setMainMsg(null);
    setUploadingMainPhoto(true);
    try {
      const url = await uploadPortraitToStorage(file);
      const next = { ...mainProfile, portraitUrl: url };
      setMainProfile(next);
      await saveClinicProfile(next);
      setMainMsg('Foto principal enviada e publicada!');
    } catch (err) {
      if (err instanceof StorageUploadError) {
        setMainErr(err.message);
      } else {
        setMainErr('Erro ao enviar foto.');
      }
    } finally {
      setUploadingMainPhoto(false);
    }
  };

  const handleBrainUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      await saveBrainModel(buf);
      showToast('Modelo 3D (.glb) salvo neste navegador.');
    } catch {
      showToast('Não foi possível ler o arquivo .glb.');
    }
  };

  const handleApptStatus = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch {
      setApptsError('Falha ao atualizar status.');
    }
  };

  const handleApptDelete = async (id: string) => {
    try {
      await deleteAppointment(id);
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    } catch {
      setApptsError('Falha ao remover solicitação.');
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/22 px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]';

  // Auth loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-[#D4B07A] animate-spin" />
      </div>
    );
  }

  // Unauthenticated gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-md w-full rounded-[24px] bg-[#140F0D] border border-[#D4B07A]/25 p-8 sm:p-10 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0B0908] border border-[#D4B07A]/35 flex items-center justify-center text-[#D4B07A] mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#F7F1EA]">
            Painel Administrativo
          </h1>
          <p className="mt-3 text-sm text-[#B5A89B] leading-relaxed">
            Acesso protegido por autenticação Firebase. Entre com a conta administradora autorizada para gerenciar suas demonstrações.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-7 w-full inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-medium champagne-btn cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>Entrar com Google</span>
          </button>
          {authError && (
            <p className="mt-4 text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-2">
              {authError}
            </p>
          )}
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-[#9E8F82] hover:text-[#E8D2B0]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para a página principal</span>
          </Link>
        </div>
      </div>
    );
  }

  // Unauthorized signed-in user gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-md w-full rounded-[24px] bg-[#140F0D] border border-amber-400/30 p-8 sm:p-10 shadow-2xl">
          <ShieldCheck className="w-10 h-10 text-amber-300 mx-auto mb-4" />
          <h1 className="font-editorial text-3xl text-[#F7F1EA] font-medium">Acesso restrito</h1>
          <p className="mt-3 text-sm text-[#B5A89B] leading-relaxed">
            A conta <span className="text-[#E8D2B0]">{user.email}</span> não possui permissão administrativa.
            Entre com <span className="text-[#E8D2B0]">{ADMIN_EMAIL}</span>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D4B07A]/35 text-xs text-[#E8D2B0] hover:border-[#D4B07A] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair da conta</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs text-[#C2B6A8] hover:text-white"
            >
              <span>Voltar ao início</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0B0908]/95 border-b border-[#D4B07A]/16 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D4B07A]/25 text-[#E8D2B0] hover:border-[#D4B07A] shrink-0"
              title="Voltar ao site principal"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-editorial text-xl sm:text-2xl text-[#F7F1EA] font-medium truncate">
                Plataforma de Demonstrações
              </h1>
              <p className="text-[11px] text-[#9E8F82] truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingDemo(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full text-xs font-medium champagne-btn cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nova Psicóloga</span>
              <span className="sm:hidden">Nova</span>
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#140F0D] border border-[#D4B07A]/25 text-xs text-[#C2B6A8] hover:text-white cursor-pointer"
              title="Sair"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-5 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'psychologists', label: 'Psicólogas / Demos', count: psychologists.length },
              { id: 'main-profile', label: 'Página Principal (/)' },
              { id: 'appointments', label: 'Solicitações' },
              { id: 'security', label: 'Segurança & 3D' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#D4B07A] text-[#140F0D]'
                    : 'bg-[#140F0D] border border-[#D4B07A]/16 text-[#C2B6A8] hover:text-[#F5EFE8]'
                }`}
              >
                <span>{item.label}</span>
                {'count' in item && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? 'bg-[#140F0D]/20 text-[#140F0D]' : 'bg-[#0B0908] text-[#D4B07A]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-8">
        {tab === 'psychologists' && (
          <div className="space-y-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/18 p-5">
                <p className="text-xs text-[#9E8F82]">Total cadastradas</p>
                <p className="mt-1 font-editorial text-4xl text-[#F7F1EA] font-medium tabular-nums">
                  {psychologists.length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#140F0D] border border-emerald-400/20 p-5">
                <p className="text-xs text-emerald-300/80">Publicadas / Ativas</p>
                <p className="mt-1 font-editorial text-4xl text-emerald-200 font-medium tabular-nums">
                  {publishedCount}
                </p>
              </div>
              <div className="rounded-2xl bg-[#140F0D] border border-amber-400/20 p-5">
                <p className="text-xs text-amber-300/80">Desativadas / Ocultas</p>
                <p className="mt-1 font-editorial text-4xl text-amber-200 font-medium tabular-nums">
                  {psychologists.length - publishedCount}
                </p>
              </div>
            </div>

            {/* Search & Refresh Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#9E8F82] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Pesquisar por nome, slug, título ou e-mail..."
                  className="w-full rounded-xl bg-[#140F0D] border border-[#D4B07A]/22 pl-10 pr-4 py-3 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]"
                />
              </div>
              <button
                type="button"
                onClick={fetchPsychologists}
                disabled={loadingList}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#140F0D] border border-[#D4B07A]/25 text-xs font-medium text-[#E8D2B0] hover:border-[#D4B07A] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                <span>Atualizar lista</span>
              </button>
            </div>

            {listError && (
              <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/35 rounded-xl px-4 py-3">
                {listError}
              </p>
            )}

            {/* Empty / Loading / Cards */}
            {loadingList && psychologists.length === 0 ? (
              <div className="py-20 flex flex-col items-center text-center text-[#9E8F82]">
                <Loader2 className="w-7 h-7 animate-spin text-[#D4B07A] mb-3" />
                <p className="text-sm">Carregando demonstrações...</p>
              </div>
            ) : filteredPsychologists.length === 0 ? (
              <div className="rounded-[24px] bg-[#140F0D] border border-[#D4B07A]/18 py-16 px-6 text-center">
                <Users className="w-10 h-10 text-[#D4B07A]/55 mx-auto mb-3" />
                <h2 className="font-editorial text-2xl text-[#F7F1EA]">
                  {searchTerm
                    ? 'Nenhuma profissional encontrada'
                    : 'Nenhuma demonstração cadastrada ainda'}
                </h2>
                <p className="mt-2 text-sm text-[#9E8F82] max-w-md mx-auto">
                  {searchTerm
                    ? 'Tente buscar por outro nome ou limpe o campo de pesquisa.'
                    : 'Clique em “Nova Psicóloga” para gerar o primeiro link individual (/demo/nome-da-profissional).'}
                </p>
                {!searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDemo(null);
                      setModalOpen(true);
                    }}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium champagne-btn cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Cadastrar primeira psicóloga</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredPsychologists.map((demo) => {
                  const demoPath = `/demo/${demo.slug}`;
                  const isCopied = copiedSlug === demo.slug;
                  return (
                    <article
                      key={demo.slug}
                      className="rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/20 hover:border-[#D4B07A]/42 transition-colors p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start gap-3.5">
                          <div
                            className="w-14 h-16 rounded-xl overflow-hidden bg-[#0B0908] border shrink-0 flex items-center justify-center"
                            style={{ borderColor: `${demo.primaryColor}66` }}
                          >
                            {demo.profilePhoto && isSafeUrl(demo.profilePhoto) ? (
                              <img
                                src={demo.profilePhoto}
                                alt={demo.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <span
                                className="font-editorial text-xl font-medium"
                                style={{ color: demo.primaryColor }}
                              >
                                {getInitials(demo.name)}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-editorial text-xl text-[#F7F1EA] font-medium truncate">
                                {demo.name}
                              </h3>
                              <span
                                className={`text-[10px] px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
                                  demo.status === 'published'
                                    ? 'border-emerald-400/45 bg-emerald-500/12 text-emerald-200'
                                    : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                                }`}
                              >
                                {demo.status === 'published' ? 'Publicada' : 'Desativada'}
                              </span>
                            </div>
                            <p className="text-xs text-[#B5A89B] truncate mt-0.5">
                              {demo.professionalTitle}
                            </p>
                            <p className="text-[11px] font-mono text-[#D4B07A] truncate mt-1">
                              {demoPath}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#9E8F82]">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: demo.primaryColor }}
                              title={`Cor primária: ${demo.primaryColor}`}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: demo.secondaryColor }}
                              title={`Cor secundária: ${demo.secondaryColor}`}
                            />
                            <span className="ml-1">
                              {demo.specialties.length}{' '}
                              {demo.specialties.length === 1 ? 'especialidade' : 'especialidades'}
                            </span>
                          </div>
                          {demo.createdAt && (
                            <span>{demo.createdAt.toLocaleDateString('pt-BR')}</span>
                          )}
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="pt-3 border-t border-[#D4B07A]/12 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(demo.slug)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0908] border border-[#D4B07A]/30 text-xs text-[#F3E2C7] hover:border-[#D4B07A] cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-[#D4B07A]" />
                            )}
                            <span>{isCopied ? 'Copiado!' : 'Copiar link'}</span>
                          </button>

                          <Link
                            to={demoPath}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0908] border border-[#D4B07A]/30 text-xs text-[#F3E2C7] hover:border-[#D4B07A]"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-[#D4B07A]" />
                            <span>Abrir demo</span>
                          </Link>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDemo(demo);
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#C2B6A8] hover:text-white cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#D4B07A]" />
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(demo)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#C2B6A8] hover:text-white cursor-pointer"
                          >
                            {demo.status === 'published' ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5 text-amber-300" />
                                <span>Desativar</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5 text-emerald-300" />
                                <span>Ativar</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(demo)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#9E8F82] hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'main-profile' && (
          <form
            onSubmit={handleSaveMainProfile}
            className="max-w-3xl rounded-[24px] bg-[#140F0D] border border-[#D4B07A]/20 p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="font-editorial text-3xl text-[#F7F1EA] font-medium">
                Página Principal (/)
              </h2>
              <p className="mt-1 text-xs text-[#9E8F82]">
                Estas alterações afetam apenas o site principal (/). As demonstrações em /demo/:slug são independentes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">Título da aba do navegador</label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.siteTitle}
                  value={mainProfile.siteTitle}
                  onChange={(e) => setMainProfile({ ...mainProfile, siteTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">Nome exibido</label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.name}
                  value={mainProfile.name}
                  onChange={(e) => setMainProfile({ ...mainProfile, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">E-mail de contato</label>
                <input
                  type="email"
                  maxLength={FIELD_LIMITS.displayEmail}
                  value={mainProfile.displayEmail}
                  onChange={(e) => setMainProfile({ ...mainProfile, displayEmail: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-[#D4B07A] mb-1.5">Telefone</label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.phone}
                  value={mainProfile.phone}
                  onChange={(e) => setMainProfile({ ...mainProfile, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B0908] border border-[#D4B07A]/16 p-4 flex flex-wrap items-center gap-4">
              {mainProfile.portraitUrl && isSafeUrl(mainProfile.portraitUrl) && (
                <img
                  src={mainProfile.portraitUrl}
                  alt={mainProfile.name}
                  className="w-16 h-20 rounded-xl object-cover object-top border border-[#D4B07A]/25"
                />
              )}
              <div className="flex-1 space-y-2 min-w-[200px]">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D4B07A]/40 text-xs text-[#F3E2C7] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
                  <span>{uploadingMainPhoto ? 'Enviando...' : 'Trocar foto principal'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleMainPhotoUpload}
                    disabled={uploadingMainPhoto}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.portraitUrl}
                  value={mainProfile.portraitUrl}
                  onChange={(e) => setMainProfile({ ...mainProfile, portraitUrl: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#D4B07A] mb-1.5">Biografia</label>
              <textarea
                rows={4}
                maxLength={FIELD_LIMITS.bio}
                value={mainProfile.bio}
                onChange={(e) => setMainProfile({ ...mainProfile, bio: e.target.value })}
                className={inputClass}
              />
            </div>

            {mainMsg && (
              <p className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-3">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{mainMsg}</span>
              </p>
            )}
            {mainErr && (
              <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl px-4 py-3">
                {mainErr}
              </p>
            )}

            <button
              type="submit"
              disabled={savingMain}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-medium champagne-btn cursor-pointer disabled:opacity-60"
            >
              {savingMain ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{savingMain ? 'Salvando...' : 'Salvar página principal'}</span>
            </button>
          </form>
        )}

        {tab === 'appointments' && (
          <div className="space-y-4 max-w-4xl">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#9E8F82]">
                Últimas 50 solicitações recebidas (página principal e demonstrações /demo/:slug).
              </p>
              <button
                type="button"
                onClick={fetchAppointments}
                disabled={loadingAppts}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#140F0D] border border-[#D4B07A]/25 text-xs text-[#E8D2B0] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAppts ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>
            </div>

            {apptsError && (
              <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl px-4 py-3">
                {apptsError}
              </p>
            )}

            {loadingAppts && appointments.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#9E8F82]">Carregando solicitações...</p>
            ) : appointments.length === 0 ? (
              <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/18 py-14 text-center">
                <Inbox className="w-8 h-8 text-[#D4B07A]/60 mx-auto mb-3" />
                <p className="text-sm text-[#C2B6A8]">Nenhuma solicitação recebida ainda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/18 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-sm text-[#F7F1EA]">{item.fullName}</p>
                        <p className="text-xs text-[#B5A89B] mt-0.5">
                          {item.email} · {item.phone}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.psychologistSlug && (
                          <Link
                            to={`/demo/${item.psychologistSlug}`}
                            className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#0B0908] border border-[#D4B07A]/30 text-[#D4B07A]"
                          >
                            /demo/{item.psychologistSlug}
                          </Link>
                        )}
                        <span
                          className={`text-[11px] px-2.5 py-1 rounded-full border ${APPT_STATUS_CLASSES[item.status]}`}
                        >
                          {APPT_STATUS_LABELS[item.status]}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D4B07A]/10">
                      <div className="flex flex-wrap gap-2 text-[11px] text-[#C2B6A8]">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0B0908] border border-[#D4B07A]/12">
                          {item.sessionFormat}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#0B0908] border border-[#D4B07A]/12">
                          {item.preferredDayTime}
                        </span>
                        {item.createdAt && (
                          <span className="px-2.5 py-1 rounded-lg bg-[#0B0908] border border-[#D4B07A]/12">
                            {item.createdAt.toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Atualizar status"
                          value={item.status}
                          onChange={(e) =>
                            handleApptStatus(item.id, e.target.value as AppointmentStatus)
                          }
                          className="rounded-lg bg-[#0B0908] border border-[#D4B07A]/22 px-2.5 py-1.5 text-xs text-[#F5EFE8]"
                        >
                          {APPOINTMENT_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-[#0B0908]">
                              {APPT_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleApptDelete(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#9E8F82] hover:text-rose-300 cursor-pointer px-2 py-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'security' && (
          <div className="max-w-3xl space-y-5">
            <div className="rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/20 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#E8D2B0]">
                <ShieldCheck className="w-4 h-4 text-[#D4B07A]" />
                <h2 className="text-sm font-medium">Chaves privadas no backend</h2>
              </div>
              <p className="text-xs text-[#B5A89B] leading-relaxed">
                Nenhuma chave privada fica exposta no navegador. O envio de e-mail e verificação captcha passam exclusivamente pelo servidor Express / Netlify Functions.
              </p>
              <div className="pt-2 space-y-2 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-[#D4B07A]/10">
                  <span className="text-[#C2B6A8]">Servidor backend</span>
                  <span className="text-emerald-300">
                    {serverStatus?.serverReady ? 'Ativo' : 'Verificando...'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#D4B07A]/10">
                  <span className="text-[#C2B6A8]">Chave de e-mail (WEB3FORMS_ACCESS_KEY)</span>
                  <span
                    className={
                      serverStatus?.emailProxyConfigured ? 'text-emerald-300' : 'text-amber-300'
                    }
                  >
                    {serverStatus?.emailProxyConfigured ? 'Configurada' : 'Pendente'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[#C2B6A8]">hCaptcha secret (HCAPTCHA_SECRET_KEY)</span>
                  <span
                    className={serverStatus?.captchaConfigured ? 'text-emerald-300' : 'text-[#9E8F82]'}
                  >
                    {serverStatus?.captchaConfigured ? 'Configurada' : 'Opcional'}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/20 p-6 space-y-3">
              <h2 className="text-sm font-medium text-[#E8D2B0]">Regras do Firebase Storage</h2>
              <p className="text-xs text-[#B5A89B] leading-relaxed">
                As regras de isolamento por pasta (<code>psychologists/{'{slug}'}/profile.*</code>) estão salvas no arquivo <code>storage.rules</code> na raiz do projeto. Cole e publique esse arquivo em <strong>Firebase Console → Storage → Rules</strong> para liberar o upload direto pelo painel.
              </p>
            </div>

            <div className="rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/20 p-6 space-y-3">
              <h2 className="text-sm font-medium text-[#E8D2B0]">Modelo 3D do Cérebro (.glb)</h2>
              <p className="text-xs text-[#B5A89B] leading-relaxed">
                O arquivo .glb fica salvo localmente no navegador (IndexedDB) ou dentro de <code>src/assets/models/</code> para carregamento imediato em todas as demonstrações.
              </p>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B0908] border border-[#D4B07A]/35 text-xs text-[#E8D2B0] hover:border-[#E8D2B0] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
                <span>Enviar arquivo .glb</span>
                <input type="file" accept=".glb,.gltf" onChange={handleBrainUpload} className="hidden" />
              </label>
            </div>
          </div>
        )}
      </main>

      {/* Create / Edit Modal */}
      <PsychologistFormModal
        isOpen={modalOpen}
        editing={editingDemo}
        existingSlugs={existingSlugs}
        onClose={() => {
          setModalOpen(false);
          setEditingDemo(null);
        }}
        onSubmit={handleSavePsychologist}
      />

      {/* In-app Delete Confirmation Modal (no window.confirm) */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar exclusão"
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => !deleting && setDeleteTarget(null)}
            aria-label="Fechar confirmação"
            className="fixed inset-0 bg-[#050403]/85 cursor-default"
          />
          <div className="relative z-10 w-full max-w-md rounded-[22px] bg-[#140F0D] border border-rose-400/35 p-6 shadow-2xl">
            <h2 className="font-editorial text-2xl text-[#F7F1EA] font-medium">
              Excluir demonstração?
            </h2>
            <p className="mt-2.5 text-sm text-[#B5A89B] leading-relaxed">
              Isso removerá permanentemente os dados e o link{' '}
              <span className="font-mono text-[#F3E2C7]">/demo/{deleteTarget.slug}</span> de{' '}
              <span className="text-[#F7F1EA]">{deleteTarget.name}</span>.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-5 py-2.5 rounded-full text-xs text-[#C2B6A8] border border-[#D4B07A]/25 hover:border-[#D4B07A]/55 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium bg-rose-500/20 border border-rose-400/55 text-rose-200 hover:bg-rose-500/30 cursor-pointer disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{deleting ? 'Excluindo...' : 'Excluir definitivamente'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[120] inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#140F0D] border border-[#D4B07A]/45 text-xs text-[#F7F1EA] shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-[#D4B07A] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
