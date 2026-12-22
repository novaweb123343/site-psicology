import { ChangeEvent, Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Globe,
  HardDrive,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import {
  BrainModelSaveError,
  getBrainModelUrl,
  saveBrainModelUrl,
} from '../services/clinicProfileService';
import { isSafeUrl } from '../types/profile';
import {
  clearSavedBrainModel,
  isValidGlbOrGltfBuffer,
  loadSavedBrainModel,
  saveBrainModel,
  validateGlbFile,
} from '../utils/brainStorage';

const BrainCanvas = lazy(() =>
  import('./BrainCanvas').then((m) => ({ default: m.BrainCanvas }))
);

const embeddedBrainModules = import.meta.glob('/src/assets/models/*.{glb,gltf}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const EMBEDDED_BRAIN_URL = Object.values(embeddedBrainModules)[0] || '';

interface BrainModelManagerProps {
  compact?: boolean;
  onNotify?: (msg: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function BrainModelManager({ compact = false, onNotify }: BrainModelManagerProps) {
  const [urlInput, setUrlInput] = useState('');
  const [savedUrl, setSavedUrl] = useState('');
  const [previewUrlOverride, setPreviewUrlOverride] = useState<string | null>(null);
  const [localBuffer, setLocalBuffer] = useState<ArrayBuffer | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [savingUrl, setSavingUrl] = useState(false);
  const [uploadingLocal, setUploadingLocal] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsRulesUpdate, setNeedsRulesUpdate] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');

  const handleModelStatusChange = useCallback(
    (status: 'idle' | 'loading' | 'loaded' | 'error') => {
      setModelStatus(status);
    },
    []
  );

  useEffect(() => {
    let active = true;
    const loadState = async () => {
      setLoadingInitial(true);
      try {
        const [remoteUrl, cachedBuf] = await Promise.all([
          getBrainModelUrl(),
          loadSavedBrainModel(),
        ]);
        if (!active) return;
        setSavedUrl(remoteUrl);
        setUrlInput(remoteUrl);
        setLocalBuffer(cachedBuf);
      } finally {
        if (active) setLoadingInitial(false);
      }
    };
    void loadState();
    return () => {
      active = false;
    };
  }, []);

  const clearFeedback = () => {
    setErrorMsg(null);
    setNeedsRulesUpdate(false);
    setSuccessMsg(null);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    clearFeedback();
    const check = validateGlbFile(file);
    if (!check.valid) {
      setErrorMsg(check.error || 'Arquivo inválido.');
      return;
    }

    setUploadingLocal(true);
    try {
      const buffer = await file.arrayBuffer();
      if (!isValidGlbOrGltfBuffer(file.name, buffer)) {
        setErrorMsg(
          'O arquivo não parece ser um modelo 3D .glb ou .gltf válido (cabeçalho inválido).'
        );
        return;
      }
      setLocalBuffer(buffer);
      setPreviewUrlOverride(null);
      await saveBrainModel(buffer);
      const msg = `Modelo "${file.name}" (${formatBytes(buffer.byteLength)}) carregado para prévia neste navegador.`;
      setSuccessMsg(msg);
      onNotify?.('Modelo 3D (.glb) salvo neste navegador.');
    } catch {
      setErrorMsg('Não foi possível ler o arquivo selecionado.');
    } finally {
      setUploadingLocal(false);
    }
  };

  const handlePreviewUrl = () => {
    clearFeedback();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Cole um link https:// de arquivo .glb ou .gltf para testar.');
      return;
    }
    if (!isSafeUrl(trimmed)) {
      setErrorMsg('O link precisa começar com https:// ou / e ter no máximo 500 caracteres.');
      return;
    }
    setLocalBuffer(null);
    setPreviewUrlOverride(trimmed);
  };

  const handleSaveUrl = async () => {
    clearFeedback();
    const trimmed = urlInput.trim();
    if (trimmed && !isSafeUrl(trimmed)) {
      setErrorMsg('O link precisa começar com https:// ou / e ter no máximo 500 caracteres.');
      return;
    }
    setSavingUrl(true);
    try {
      const persisted = await saveBrainModelUrl(trimmed);
      setSavedUrl(persisted);
      setPreviewUrlOverride(null);
      if (persisted) {
        if (localBuffer) {
          await clearSavedBrainModel();
          setLocalBuffer(null);
        }
        const msg = 'Link do modelo 3D salvo! Agora aparece para todos os visitantes e demos.';
        setSuccessMsg(msg);
        onNotify?.('Modelo 3D público atualizado para todos.');
      } else {
        setSuccessMsg('Link público removido. O site usará o arquivo embutido ou modelo padrão.');
        onNotify?.('Link do modelo 3D removido.');
      }
    } catch (err) {
      if (err instanceof BrainModelSaveError) {
        setErrorMsg(err.message);
        setNeedsRulesUpdate(err.needsRulesUpdate);
      } else {
        setErrorMsg('Não foi possível salvar o link agora.');
      }
    } finally {
      setSavingUrl(false);
    }
  };

  const handleClearLocal = async () => {
    clearFeedback();
    setClearing(true);
    try {
      await clearSavedBrainModel();
      setLocalBuffer(null);
      setPreviewUrlOverride(null);
      setSuccessMsg('Prévia local removida. Visualizando o modelo ativo para os visitantes.');
      onNotify?.('Prévia local do modelo 3D removida.');
    } finally {
      setClearing(false);
    }
  };

  const effectiveUrl =
    previewUrlOverride !== null
      ? previewUrlOverride
      : savedUrl || EMBEDDED_BRAIN_URL || undefined;

  const activeSource = localBuffer
    ? 'local'
    : previewUrlOverride !== null
      ? 'preview'
      : savedUrl
        ? 'remote'
        : EMBEDDED_BRAIN_URL
          ? 'embedded'
          : 'procedural';

  const sourceBadge = {
    local: {
      label: `Prévia local (${formatBytes(localBuffer?.byteLength || 0)})`,
      classes: 'border-amber-400/45 bg-amber-400/12 text-amber-200',
    },
    preview: {
      label: 'Testando link (não salvo)',
      classes: 'border-sky-400/45 bg-sky-400/12 text-sky-200',
    },
    remote: {
      label: 'Link público (todos veem)',
      classes: 'border-emerald-400/45 bg-emerald-400/12 text-emerald-200',
    },
    embedded: {
      label: 'Embutido no site (todos veem)',
      classes: 'border-emerald-400/45 bg-emerald-400/12 text-emerald-200',
    },
    procedural: {
      label: 'Modelo padrão do site',
      classes: 'border-[#D4B07A]/30 bg-[#0B0908] text-[#B5A89B]',
    },
  }[activeSource];

  return (
    <div className={`rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/20 ${compact ? 'p-4 space-y-4' : 'p-6 space-y-5'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className={`${compact ? 'text-sm' : 'text-base'} font-medium text-[#E8D2B0] flex items-center gap-2`}>
            <Sparkles className="w-4 h-4 text-[#D4B07A]" />
            <span>Modelo 3D do Cérebro (.glb / .gltf)</span>
          </h2>
          <p className="mt-1 text-xs text-[#9E8F82] leading-relaxed">
            Substitua o modelo padrão por um arquivo <code className="text-[#E8D2B0]">.glb</code> profissional em todas as páginas e demonstrações.
          </p>
        </div>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] border ${sourceBadge.classes}`}>
          {sourceBadge.label}
        </span>
      </div>

      {/* Live 3D Preview */}
      <div className="rounded-2xl bg-[#070605] border border-[#D4B07A]/15 overflow-hidden relative">
        {loadingInitial ? (
          <div className="h-[260px] sm:h-[300px] flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-[#D4B07A] animate-spin" />
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="h-[260px] sm:h-[300px] flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-[#D4B07A] animate-spin" />
              </div>
            }
          >
            <BrainCanvas
              compact
              modelBuffer={localBuffer}
              modelUrl={effectiveUrl}
              onModelStatusChange={handleModelStatusChange}
            />
          </Suspense>
        )}
      </div>

      {modelStatus === 'error' && activeSource === 'preview' && (
        <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/35 rounded-xl px-3.5 py-2.5">
          Não foi possível carregar esse link. Confirme se é um endereço direto para o arquivo <code>.glb</code> com CORS liberado (ex.: GitHub Raw, jsDelivr, Hugging Face ou Cloudflare R2).
        </p>
      )}

      {/* Option 1: Public URL for ALL visitors */}
      <div className="rounded-xl bg-[#0B0908] border border-[#D4B07A]/18 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#E8D2B0]">
          <Globe className="w-3.5 h-3.5 text-[#D4B07A]" />
          <span>Link público .glb (aparece para TODOS os visitantes)</span>
        </div>

        <input
          type="url"
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            if (errorMsg) clearFeedback();
          }}
          placeholder="https://exemplo.com/meu-cerebro.glb"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#140F0D] border border-[#D4B07A]/25 text-xs text-[#F5EFE8] placeholder:text-[#7D7066] focus:outline-none focus:border-[#D4B07A]"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePreviewUrl}
            disabled={savingUrl || !urlInput.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D4B07A]/35 text-xs text-[#E8D2B0] hover:border-[#E8D2B0] disabled:opacity-45 cursor-pointer transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Testar prévia</span>
          </button>

          <button
            type="button"
            onClick={handleSaveUrl}
            disabled={savingUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium champagne-btn disabled:opacity-55 cursor-pointer"
          >
            {savingUrl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savingUrl ? 'Salvando...' : 'Salvar para todos'}</span>
          </button>
        </div>

        <p className="text-[11px] text-[#8F8277] leading-relaxed">
          Onde hospedar grátis com link direto: <strong className="text-[#C2B6A8]">GitHub + jsDelivr</strong>, <strong className="text-[#C2B6A8]">Hugging Face</strong>, ou coloque o arquivo dentro da pasta <code className="text-[#E8D2B0]">src/assets/models/</code> no projeto (sem precisar pagar Firebase Storage).
        </p>
      </div>

      {/* Option 2: Instant local upload from computer */}
      <div className="rounded-xl bg-[#0B0908] border border-[#D4B07A]/18 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#E8D2B0]">
          <HardDrive className="w-3.5 h-3.5 text-[#D4B07A]" />
          <span>Enviar .glb do computador (prévia imediata neste navegador)</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#140F0D] border border-[#D4B07A]/35 text-xs text-[#E8D2B0] hover:border-[#E8D2B0] cursor-pointer transition-colors">
            {uploadingLocal ? (
              <Loader2 className="w-3.5 h-3.5 text-[#D4B07A] animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-[#D4B07A]" />
            )}
            <span>{localBuffer ? 'Trocar arquivo .glb' : 'Enviar arquivo .glb'}</span>
            <input
              type="file"
              accept=".glb,.gltf"
              onChange={handleFileUpload}
              disabled={uploadingLocal}
              className="hidden"
            />
          </label>

          {localBuffer && (
            <button
              type="button"
              onClick={handleClearLocal}
              disabled={clearing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#8B7F73]/40 text-xs text-[#B5A89B] hover:text-[#F5EFE8] hover:border-[#D4B07A]/50 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Remover prévia local</span>
            </button>
          )}
        </div>

        <p className="text-[11px] text-[#8F8277] leading-relaxed">
          O envio direto do PC fica salvo só neste navegador para você testar o visual. Para liberar para todas as psicólogas no Netlify sem plano Blaze, envie o arquivo em <code className="text-[#E8D2B0]">src/assets/models/</code> ou cole o link público acima.
        </p>
      </div>

      {/* Feedback */}
      {errorMsg && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/40 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5 leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
          <div className="space-y-1">
            <p>{errorMsg}</p>
            {needsRulesUpdate && (
              <p className="text-[11px] text-amber-100/80">
                Dica: abra o arquivo <code className="text-white">firestore.rules</code> atualizado, cole em <strong>Firebase Console → Firestore → Regras → Publicar</strong> e tente salvar novamente.
              </p>
            )}
          </div>
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
          <span>{successMsg}</span>
        </div>
      )}

      {savedUrl && (
        <a
          href={savedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] text-[#D4B07A] hover:underline"
        >
          <ExternalLink className="w-3 h-3" />
          <span>Abrir arquivo .glb público salvo</span>
        </a>
      )}
    </div>
  );
}
