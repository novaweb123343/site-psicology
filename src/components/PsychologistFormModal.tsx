import { ChangeEvent, FormEvent, KeyboardEvent, useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Link2,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PsychologistStorageError,
  uploadPsychologistPhoto,
} from '../services/psychologistService';
import { ADMIN_EMAIL, isSafeUrl } from '../types/profile';
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  PSYCHOLOGIST_LIMITS,
  PsychologistDemo,
  PsychologistInput,
  PsychologistStatus,
  buildUniqueSlugFromSet,
  isValidHexColor,
  slugifyName,
} from '../types/psychologist';

interface PsychologistFormModalProps {
  isOpen: boolean;
  editing: PsychologistDemo | null;
  existingSlugs: Set<string>;
  onClose: () => void;
  onSubmit: (payload: PsychologistInput, editingSlug?: string) => Promise<void>;
}

const COLOR_PRESETS = [
  { name: 'Champagne & Ouro', primary: '#D4B07A', secondary: '#E8D2B0' },
  { name: 'Rosa Seco & Pérola', primary: '#C88E8E', secondary: '#E8C9C9' },
  { name: 'Sálvia & Areia', primary: '#7FA38D', secondary: '#C5DEC9' },
  { name: 'Lavanda & Seda', primary: '#9A88BD', secondary: '#D4CBE6' },
  { name: 'Azul Petróleo', primary: '#6297A8', secondary: '#B6D5DF' },
];

const INITIAL_FORM: PsychologistInput = {
  name: '',
  professionalTitle: 'Psicóloga Clínica',
  profilePhoto: '',
  biography: '',
  specialties: [],
  email: '',
  phone: '',
  address: '',
  primaryColor: DEFAULT_PRIMARY_COLOR,
  secondaryColor: DEFAULT_SECONDARY_COLOR,
  status: 'published',
  slug: '',
};

export function PsychologistFormModal({
  isOpen,
  editing,
  existingSlugs,
  onClose,
  onSubmit,
}: PsychologistFormModalProps) {
  const [form, setForm] = useState<PsychologistInput>(INITIAL_FORM);
  const [slugLockedManually, setSlugLockedManually] = useState(false);
  const [specialtyDraft, setSpecialtyDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoRuleHint, setPhotoRuleHint] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setPhotoError(null);
    setPhotoRuleHint(false);
    setSpecialtyDraft('');
    if (editing) {
      setForm({
        name: editing.name,
        professionalTitle: editing.professionalTitle,
        profilePhoto: editing.profilePhoto,
        biography: editing.biography,
        specialties: [...editing.specialties],
        email: editing.email,
        phone: editing.phone,
        address: editing.address,
        primaryColor: editing.primaryColor,
        secondaryColor: editing.secondaryColor,
        status: editing.status,
        slug: editing.slug,
      });
      setSlugLockedManually(true);
    } else {
      setForm(INITIAL_FORM);
      setSlugLockedManually(false);
    }
  }, [isOpen, editing]);

  if (!isOpen) return null;

  const computedSlug = editing
    ? editing.slug
    : slugLockedManually && form.slug
      ? slugifyName(form.slug) || buildUniqueSlugFromSet(form.name || 'psicologa', existingSlugs)
      : form.name.trim()
        ? buildUniqueSlugFromSet(form.name, existingSlugs)
        : '';

  const previewUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/demo/${computedSlug || 'nome-da-profissional'}`
      : `/demo/${computedSlug || 'nome-da-profissional'}`;

  const addSpecialty = () => {
    const clean = specialtyDraft.trim().slice(0, PSYCHOLOGIST_LIMITS.specialtyItem);
    if (!clean) return;
    if (form.specialties.length >= PSYCHOLOGIST_LIMITS.maxSpecialties) {
      setError(`Limite máximo de ${PSYCHOLOGIST_LIMITS.maxSpecialties} especialidades atingido.`);
      return;
    }
    if (form.specialties.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSpecialtyDraft('');
      return;
    }
    setForm((prev) => ({ ...prev, specialties: [...prev.specialties, clean] }));
    setSpecialtyDraft('');
    setError(null);
  };

  const handleSpecialtyKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSpecialty();
    }
  };

  const removeSpecialty = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== idx),
    }));
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const targetSlug = computedSlug;
    if (!targetSlug) {
      setPhotoError('Preencha primeiro o nome da psicóloga para gerar a pasta da foto.');
      return;
    }

    setPhotoError(null);
    setPhotoRuleHint(false);
    setUploading(true);

    try {
      const url = await uploadPsychologistPhoto(targetSlug, file);
      setForm((prev) => ({
        ...prev,
        profilePhoto: url,
        // Lock slug so the uploaded photo path matches the saved Firestore doc ID
        slug: prev.slug || targetSlug,
      }));
      if (!editing) {
        setSlugLockedManually(true);
      }
    } catch (err) {
      if (err instanceof PsychologistStorageError) {
        setPhotoError(err.message);
        setPhotoRuleHint(err.needsRulesSetup);
      } else {
        setPhotoError('Erro ao enviar foto. Tente novamente.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.name.trim().length < 2) {
      setError('Informe o nome completo da psicóloga (mínimo 2 caracteres).');
      return;
    }
    if (!isValidHexColor(form.primaryColor) || !isValidHexColor(form.secondaryColor)) {
      setError('Use cores no formato hexadecimal válido (ex: #D4B07A).');
      return;
    }
    if (form.profilePhoto.trim() && !isSafeUrl(form.profilePhoto)) {
      setError('O endereço da foto deve começar com https:// ou /');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          ...form,
          slug: computedSlug,
        },
        editing?.slug
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar os dados. Verifique sua sessão de administrador.'
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#0B0908] border border-[#D4B07A]/22 px-3.5 py-2.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] focus:outline-none focus:ring-1 focus:ring-[#D4B07A]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Editar demonstração de psicóloga' : 'Cadastrar nova psicóloga'}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
    >
      <button
        type="button"
        aria-label="Fechar formulário"
        onClick={onClose}
        className="fixed inset-0 bg-[#050403]/85 cursor-default"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] rounded-[24px] bg-[#0E0B09] border border-[#D4B07A]/30 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#D4B07A]/16 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#F7F1EA] font-medium leading-none">
              {editing ? `Editar: ${editing.name}` : 'Nova Demonstração'}
            </h2>
            <p className="mt-1.5 text-xs text-[#9E8F82]">
              Cada psicóloga possui documento e pasta de fotos completamente isolados no Firebase.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-9 h-9 rounded-lg border border-[#D4B07A]/20 text-[#C2B6A8] hover:text-white hover:border-[#D4B07A]/50 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Name & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#D4B07A] mb-1.5">Nome completo *</label>
              <input
                type="text"
                required
                maxLength={PSYCHOLOGIST_LIMITS.name}
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Dra. Jane Smith"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-[#D4B07A] mb-1.5">Título profissional *</label>
              <input
                type="text"
                required
                maxLength={PSYCHOLOGIST_LIMITS.professionalTitle}
                value={form.professionalTitle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, professionalTitle: e.target.value }))
                }
                placeholder="Ex: Psicóloga Clínica · CRP 00/00000"
                className={inputClass}
              />
            </div>
          </div>

          {/* Automatic Unique Slug Preview */}
          <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8D2B0]">
                <Link2 className="w-3.5 h-3.5 text-[#D4B07A]" />
                <span>Endereço exclusivo da demonstração (slug)</span>
              </label>
              {editing ? (
                <span className="text-[11px] text-[#9E8F82]">Fixo após publicação</span>
              ) : (
                <span className="text-[11px] text-emerald-300/90">Gerado automaticamente</span>
              )}
            </div>

            {!editing && (
              <input
                type="text"
                maxLength={PSYCHOLOGIST_LIMITS.slugMax}
                value={slugLockedManually ? form.slug || '' : computedSlug}
                onChange={(e) => {
                  setSlugLockedManually(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
                }}
                placeholder="dr-jane-smith"
                className={`${inputClass} font-mono text-xs`}
              />
            )}

            <p className="text-xs text-[#B5A89B] break-all">
              Link final:{' '}
              <span className="text-[#F3E2C7] font-mono">{previewUrl}</span>
            </p>
          </div>

          {/* Isolated Profile Photo Upload */}
          <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-[#E8D2B0]">
                Foto de perfil (pasta isolada: psychologists/{computedSlug || 'slug'}/profile)
              </label>
              {form.profilePhoto && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, profilePhoto: '' }))}
                  className="inline-flex items-center gap-1 text-[11px] text-[#9E8F82] hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remover</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#0B0908] border border-[#D4B07A]/25 shrink-0 flex items-center justify-center">
                {form.profilePhoto && isSafeUrl(form.profilePhoto) ? (
                  <img
                    src={form.profilePhoto}
                    alt="Prévia da foto"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <Camera className="w-6 h-6 text-[#786D62]" />
                )}
              </div>

              <div className="flex-1 space-y-2.5">
                <label
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    uploading
                      ? 'bg-[#0B0908] border-[#D4B07A]/20 text-[#9E8F82] pointer-events-none'
                      : 'bg-[#0B0908] border-[#D4B07A]/45 text-[#F3E2C7] hover:border-[#F3E2C7]'
                  }`}
                >
                  {uploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4B07A]" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
                  )}
                  <span>{uploading ? 'Enviando para o Storage...' : 'Enviar ou substituir foto'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  maxLength={PSYCHOLOGIST_LIMITS.profilePhoto}
                  value={form.profilePhoto}
                  onChange={(e) => setForm((prev) => ({ ...prev, profilePhoto: e.target.value }))}
                  placeholder="Ou cole uma URL https:// de imagem"
                  className={inputClass}
                />
              </div>
            </div>

            {photoError && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-200 space-y-1.5">
                <p>{photoError}</p>
                {photoRuleHint && (
                  <p className="text-[11px] text-[#D7C9BA]">
                    Copie o conteúdo do arquivo <code>storage.rules</code> para{' '}
                    <strong>Firebase Console → Storage → Rules</strong> (admin:{' '}
                    <code>{ADMIN_EMAIL}</code>).
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Contact & Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#D4B07A] mb-1.5">E-mail de contato *</label>
              <input
                type="email"
                required
                maxLength={PSYCHOLOGIST_LIMITS.email}
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="contato@profissional.com.br"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-[#D4B07A] mb-1.5">Telefone / WhatsApp *</label>
              <input
                type="text"
                required
                maxLength={PSYCHOLOGIST_LIMITS.phone}
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="(11) 99999-0000"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#D4B07A] mb-1.5">Endereço ou cidade / modalidade</label>
            <input
              type="text"
              maxLength={PSYCHOLOGIST_LIMITS.address}
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Ex: São Paulo, SP · Atendimento presencial e online"
              className={inputClass}
            />
          </div>

          {/* Biography */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-[#D4B07A]">Biografia</label>
              <span className="text-[11px] text-[#8B7F73]">
                {form.biography.length}/{PSYCHOLOGIST_LIMITS.biography}
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={PSYCHOLOGIST_LIMITS.biography}
              value={form.biography}
              onChange={(e) => setForm((prev) => ({ ...prev, biography: e.target.value }))}
              placeholder="Descreva a formação, experiência e abordagem terapêutica desta psicóloga..."
              className={inputClass}
            />
          </div>

          {/* Specialties Tag Editor */}
          <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#E8D2B0]">
                Especialidades ({form.specialties.length}/{PSYCHOLOGIST_LIMITS.maxSpecialties})
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={PSYCHOLOGIST_LIMITS.specialtyItem}
                value={specialtyDraft}
                onChange={(e) => setSpecialtyDraft(e.target.value)}
                onKeyDown={handleSpecialtyKeyDown}
                placeholder="Ex: Ansiedade, Terapia de Casal, Burnout..."
                className={inputClass}
              />
              <button
                type="button"
                onClick={addSpecialty}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B0908] border border-[#D4B07A]/40 text-xs font-medium text-[#E8D2B0] hover:border-[#F3E2C7] whitespace-nowrap cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar</span>
              </button>
            </div>

            {form.specialties.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.specialties.map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B0908] border border-[#D4B07A]/35 text-xs text-[#F3E2C7]"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => removeSpecialty(idx)}
                      aria-label={`Remover ${item}`}
                      className="text-[#9E8F82] hover:text-rose-300 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Brand Colors */}
          <div className="rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-[#E8D2B0]">
                Cores exclusivas desta demonstração
              </label>
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium"
                style={{
                  background: `linear-gradient(135deg, ${form.secondaryColor}, ${form.primaryColor})`,
                  color: '#140F0D',
                }}
              >
                <span>Prévia do botão</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={isValidHexColor(form.primaryColor) ? form.primaryColor : DEFAULT_PRIMARY_COLOR}
                  onChange={(e) => setForm((prev) => ({ ...prev, primaryColor: e.target.value }))}
                  className="w-11 h-11 rounded-xl bg-transparent border border-[#D4B07A]/25 cursor-pointer shrink-0"
                  aria-label="Seletor de cor primária"
                />
                <div className="flex-1">
                  <label className="block text-[11px] text-[#9E8F82] mb-1">Cor primária</label>
                  <input
                    type="text"
                    maxLength={7}
                    value={form.primaryColor}
                    onChange={(e) => setForm((prev) => ({ ...prev, primaryColor: e.target.value }))}
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={
                    isValidHexColor(form.secondaryColor)
                      ? form.secondaryColor
                      : DEFAULT_SECONDARY_COLOR
                  }
                  onChange={(e) => setForm((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                  className="w-11 h-11 rounded-xl bg-transparent border border-[#D4B07A]/25 cursor-pointer shrink-0"
                  aria-label="Seletor de cor secundária"
                />
                <div className="flex-1">
                  <label className="block text-[11px] text-[#9E8F82] mb-1">Cor secundária</label>
                  <input
                    type="text"
                    maxLength={7}
                    value={form.secondaryColor}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, secondaryColor: e.target.value }))
                    }
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      primaryColor: preset.primary,
                      secondaryColor: preset.secondary,
                    }))
                  }
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0B0908] border border-[#D4B07A]/20 hover:border-[#D4B07A]/55 text-[11px] text-[#C2B6A8] hover:text-[#F5EFE8] cursor-pointer transition-colors"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${preset.secondary}, ${preset.primary})`,
                    }}
                  />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Publication Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#140F0D] border border-[#D4B07A]/20 p-4">
            <div>
              <p className="text-xs font-medium text-[#E8D2B0]">Status da demonstração</p>
              <p className="text-[11px] text-[#9E8F82] mt-0.5">
                Apenas demonstrações publicadas ficam visíveis para visitantes.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(
                [
                  { value: 'published', label: 'Publicada' },
                  { value: 'disabled', label: 'Desativada' },
                ] as ReadonlyArray<{ value: PsychologistStatus; label: string }>
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, status: opt.value }))}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    form.status === opt.value
                      ? opt.value === 'published'
                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200'
                        : 'bg-amber-500/20 border border-amber-400/50 text-amber-200'
                      : 'bg-[#0B0908] border border-[#D4B07A]/18 text-[#9E8F82]'
                  }`}
                >
                  {form.status === opt.value && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/35 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          {/* Footer actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#D4B07A]/14">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-medium text-[#C2B6A8] border border-[#D4B07A]/25 hover:border-[#D4B07A]/55 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-xs sm:text-sm font-medium champagne-btn cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Criar demonstração'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
