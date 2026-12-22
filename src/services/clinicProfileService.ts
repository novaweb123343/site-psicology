import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { DEFAULT_CLINIC_PROFILE } from '../data/defaultProfile';
import { OperationType, db, handleFirestoreError, storage } from '../firebase';
import {
  ALLOWED_DAY_TIMES,
  ALLOWED_SESSION_FORMATS,
  AppointmentRecord,
  AppointmentStatus,
  ClinicProfile,
  EMAIL_REGEX,
  FIELD_LIMITS,
  PreferredDayTime,
  SessionFormat,
  isSafeUrl,
} from '../types/profile';

const CLINIC_COLLECTION = 'clinics';
const CLINIC_DOC_ID = 'default';
const APPOINTMENTS_COLLECTION = 'appointments';
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PORTRAIT_DIMENSION = 960;

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function mergeRemoteProfile(data: Partial<ClinicProfile> | undefined): ClinicProfile {
  if (!data) return DEFAULT_CLINIC_PROFILE;
  return {
    ...DEFAULT_CLINIC_PROFILE,
    ...data,
    siteTitle:
      typeof data.siteTitle === 'string' && data.siteTitle.trim()
        ? clampString(data.siteTitle, FIELD_LIMITS.siteTitle)
        : DEFAULT_CLINIC_PROFILE.siteTitle,
    portraitUrl:
      typeof data.portraitUrl === 'string' && isSafeUrl(data.portraitUrl) && data.portraitUrl
        ? data.portraitUrl
        : DEFAULT_CLINIC_PROFILE.portraitUrl,
    brainModelUrl:
      typeof data.brainModelUrl === 'string' && isSafeUrl(data.brainModelUrl)
        ? data.brainModelUrl.trim()
        : '',
  };
}

function sanitizeProfilePayload(profile: ClinicProfile): ClinicProfile {
  const safePortrait = isSafeUrl(profile.portraitUrl)
    ? clampString(profile.portraitUrl, FIELD_LIMITS.portraitUrl)
    : DEFAULT_CLINIC_PROFILE.portraitUrl;

  return {
    siteTitle: clampString(
      profile.siteTitle || DEFAULT_CLINIC_PROFILE.siteTitle,
      FIELD_LIMITS.siteTitle
    ),
    name: clampString(profile.name || DEFAULT_CLINIC_PROFILE.name, FIELD_LIMITS.name),
    title: clampString(profile.title || DEFAULT_CLINIC_PROFILE.title, FIELD_LIMITS.title),
    licenseNumber: clampString(
      profile.licenseNumber || DEFAULT_CLINIC_PROFILE.licenseNumber,
      FIELD_LIMITS.licenseNumber
    ),
    cityState: clampString(
      profile.cityState || DEFAULT_CLINIC_PROFILE.cityState,
      FIELD_LIMITS.cityState
    ),
    officeAddress: clampString(
      profile.officeAddress || DEFAULT_CLINIC_PROFILE.officeAddress,
      FIELD_LIMITS.officeAddress
    ),
    phone: clampString(profile.phone || DEFAULT_CLINIC_PROFILE.phone, FIELD_LIMITS.phone),
    displayEmail: clampString(
      profile.displayEmail || DEFAULT_CLINIC_PROFILE.displayEmail,
      FIELD_LIMITS.displayEmail
    ),
    hours: clampString(profile.hours || DEFAULT_CLINIC_PROFILE.hours, FIELD_LIMITS.hours),
    sessionLength: clampString(
      profile.sessionLength || DEFAULT_CLINIC_PROFILE.sessionLength,
      FIELD_LIMITS.sessionLength
    ),
    instagram: clampString(profile.instagram || '', FIELD_LIMITS.instagram),
    education: clampString(profile.education || '', FIELD_LIMITS.education),
    specialtiesSummary: clampString(
      profile.specialtiesSummary || '',
      FIELD_LIMITS.specialtiesSummary
    ),
    bio: clampString(profile.bio || '', FIELD_LIMITS.bio),
    clinicalApproach: clampString(
      profile.clinicalApproach || '',
      FIELD_LIMITS.clinicalApproach
    ),
    heroEyebrow: clampString(profile.heroEyebrow || '', FIELD_LIMITS.heroEyebrow),
    heroHeadlineStart: clampString(
      profile.heroHeadlineStart || '',
      FIELD_LIMITS.heroHeadlineStart
    ),
    heroHeadlineHighlight: clampString(
      profile.heroHeadlineHighlight || '',
      FIELD_LIMITS.heroHeadlineHighlight
    ),
    heroHeadlineEnd: clampString(profile.heroHeadlineEnd || '', FIELD_LIMITS.heroHeadlineEnd),
    heroSubtitle: clampString(profile.heroSubtitle || '', FIELD_LIMITS.heroSubtitle),
    heroPrimaryCta: clampString(profile.heroPrimaryCta || '', FIELD_LIMITS.heroPrimaryCta),
    portraitUrl: safePortrait,
    ...(profile.brainModelUrl && isSafeUrl(profile.brainModelUrl)
      ? { brainModelUrl: clampString(profile.brainModelUrl, FIELD_LIMITS.brainModelUrl) }
      : {}),
  };
}

export async function loadClinicProfile(): Promise<ClinicProfile> {
  try {
    const snap = await getDoc(doc(db, CLINIC_COLLECTION, CLINIC_DOC_ID));
    if (!snap.exists()) {
      return DEFAULT_CLINIC_PROFILE;
    }
    return mergeRemoteProfile(snap.data() as Partial<ClinicProfile>);
  } catch (error) {
    // Gracefully fall back to default profile if offline or rules deny on initial load
    console.warn('Could not load remote clinic profile, using default:', error);
    return DEFAULT_CLINIC_PROFILE;
  }
}

export function subscribeClinicProfile(
  onData: (profile: ClinicProfile) => void
): () => void {
  const profileRef = doc(db, CLINIC_COLLECTION, CLINIC_DOC_ID);
  return onSnapshot(
    profileRef,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_CLINIC_PROFILE);
        return;
      }
      onData(mergeRemoteProfile(snap.data() as Partial<ClinicProfile>));
    },
    (error) => {
      console.warn('Real-time profile subscription failed, keeping current state:', error);
      onData(DEFAULT_CLINIC_PROFILE);
    }
  );
}

async function compressPortraitImage(file: File): Promise<{ blob: Blob; ext: 'webp' | 'jpg'; contentType: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_PORTRAIT_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const targetW = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const targetH = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Navegador não conseguiu processar a imagem.');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const toBlob = (type: string, quality: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

    const webpBlob = await toBlob('image/webp', 0.85);
    if (webpBlob && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, ext: 'webp', contentType: 'image/webp' };
    }

    const jpegBlob = await toBlob('image/jpeg', 0.86);
    if (!jpegBlob) {
      throw new Error('Falha ao otimizar a imagem antes do envio.');
    }
    return { blob: jpegBlob, ext: 'jpg', contentType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export class StorageUploadError extends Error {
  needsRulesSetup: boolean;
  constructor(message: string, needsRulesSetup = false) {
    super(message);
    this.name = 'StorageUploadError';
    this.needsRulesSetup = needsRulesSetup;
  }
}

export async function uploadPortraitToStorage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new StorageUploadError('Envie uma imagem nos formatos JPG, PNG ou WebP.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new StorageUploadError('A imagem deve ter no máximo 10 MB.');
  }

  const { blob, ext, contentType } = await compressPortraitImage(file);
  const path = `clinic-media/portrait-${Date.now()}.${ext}`;
  const targetRef = storageRef(storage, path);

  try {
    await uploadBytes(targetRef, blob, {
      contentType,
      cacheControl: 'public,max-age=31536000',
    });
    const url = await getDownloadURL(targetRef);
    if (!isSafeUrl(url)) {
      throw new StorageUploadError('URL retornada pelo Storage excedeu o limite permitido.');
    }
    return url;
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (
      code === 'storage/unauthorized' ||
      code === 'storage/unauthenticated' ||
      code === 'storage/bucket-not-found' ||
      code === 'storage/unknown'
    ) {
      throw new StorageUploadError(
        'O Firebase Storage ainda precisa ser liberado nas regras do console para aceitar envios diretos do navegador. Enquanto isso, você pode colar qualquer link https:// de imagem abaixo.',
        true
      );
    }
    if (code === 'storage/quota-exceeded') {
      throw new StorageUploadError('Limite de armazenamento do Firebase Storage atingido.');
    }
    throw new StorageUploadError(
      'Não foi possível enviar a foto agora. Tente novamente ou use um link https://.'
    );
  }
}

export async function saveClinicProfile(profile: ClinicProfile): Promise<ClinicProfile> {
  const path = `${CLINIC_COLLECTION}/${CLINIC_DOC_ID}`;
  const clean = sanitizeProfilePayload(profile);

  if (!EMAIL_REGEX.test(clean.displayEmail)) {
    throw new Error('Informe um e-mail de exibição válido.');
  }

  try {
    await setDoc(doc(db, CLINIC_COLLECTION, CLINIC_DOC_ID), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export class BrainModelSaveError extends Error {
  needsRulesUpdate: boolean;
  constructor(message: string, needsRulesUpdate = false) {
    super(message);
    this.name = 'BrainModelSaveError';
    this.needsRulesUpdate = needsRulesUpdate;
  }
}

export async function getBrainModelUrl(): Promise<string> {
  try {
    const snap = await getDoc(doc(db, CLINIC_COLLECTION, CLINIC_DOC_ID));
    if (!snap.exists()) return '';
    const data = snap.data() as { brainModelUrl?: unknown };
    return typeof data.brainModelUrl === 'string' && isSafeUrl(data.brainModelUrl)
      ? data.brainModelUrl.trim()
      : '';
  } catch {
    return '';
  }
}

export async function saveBrainModelUrl(rawUrl: string): Promise<string> {
  const cleanUrl = rawUrl.trim();
  if (cleanUrl && !isSafeUrl(cleanUrl)) {
    throw new BrainModelSaveError(
      'O link precisa começar com https:// ou / e ter no máximo 500 caracteres.'
    );
  }
  const ref = doc(db, CLINIC_COLLECTION, CLINIC_DOC_ID);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        brainModelUrl: cleanUrl,
        updatedAt: serverTimestamp(),
      });
    } else {
      const base = sanitizeProfilePayload(DEFAULT_CLINIC_PROFILE);
      await setDoc(ref, {
        ...base,
        brainModelUrl: cleanUrl,
        updatedAt: serverTimestamp(),
      });
    }
    window.dispatchEvent(new CustomEvent('brain-model-updated', { detail: { url: cleanUrl } }));
    return cleanUrl;
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    const msg = error instanceof Error ? error.message : String(error);
    if (code === 'permission-denied' || msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
      throw new BrainModelSaveError(
        'As regras do Firestore ainda precisam ser atualizadas para aceitar o campo brainModelUrl. Cole o conteúdo atualizado de firestore.rules em Firebase Console → Firestore → Regras → Publicar.',
        true
      );
    }
    throw new BrainModelSaveError(
      'Não foi possível salvar o link do modelo 3D agora. Tente novamente.'
    );
  }
}

export interface CreateAppointmentInput {
  fullName: string;
  email: string;
  phone: string;
  sessionFormat: SessionFormat;
  preferredDayTime: PreferredDayTime;
  psychologistSlug?: string;
}

export async function createAppointment(input: CreateAppointmentInput): Promise<string> {
  const fullName = clampString(input.fullName, FIELD_LIMITS.fullName);
  const email = clampString(input.email.toLowerCase(), FIELD_LIMITS.email);
  const phone = clampString(input.phone, FIELD_LIMITS.phone);

  if (fullName.length < 2) {
    throw new Error('Informe seu nome completo.');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Informe um e-mail válido.');
  }
  if (phone.length < 8) {
    throw new Error('Informe um telefone válido.');
  }
  if (!ALLOWED_SESSION_FORMATS.includes(input.sessionFormat)) {
    throw new Error('Selecione um formato de sessão válido.');
  }
  if (!ALLOWED_DAY_TIMES.includes(input.preferredDayTime)) {
    throw new Error('Selecione um período preferencial válido.');
  }

  const ref = doc(collection(db, APPOINTMENTS_COLLECTION));
  const path = `${APPOINTMENTS_COLLECTION}/${ref.id}`;
  const cleanSlug =
    typeof input.psychologistSlug === 'string' &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.psychologistSlug.trim().toLowerCase()) &&
    input.psychologistSlug.trim().length >= 2 &&
    input.psychologistSlug.trim().length <= 80
      ? input.psychologistSlug.trim().toLowerCase()
      : undefined;

  try {
    await setDoc(ref, {
      fullName,
      email,
      phone,
      sessionFormat: input.sessionFormat,
      preferredDayTime: input.preferredDayTime,
      ...(cleanSlug ? { psychologistSlug: cleanSlug } : {}),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listAppointments(): Promise<AppointmentRecord[]> {
  try {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const createdTs = data.createdAt as { toDate?: () => Date } | undefined;
      const updatedTs = data.updatedAt as { toDate?: () => Date } | undefined;
      return {
        id: d.id,
        fullName: String(data.fullName || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        sessionFormat: data.sessionFormat as SessionFormat,
        preferredDayTime: data.preferredDayTime as PreferredDayTime,
        psychologistSlug:
          typeof data.psychologistSlug === 'string' ? data.psychologistSlug : undefined,
        status: (data.status as AppointmentStatus) || 'new',
        createdAt: createdTs?.toDate ? createdTs.toDate() : null,
        updatedAt: updatedTs?.toDate ? updatedTs.toDate() : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, APPOINTMENTS_COLLECTION);
  }
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<void> {
  const path = `${APPOINTMENTS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, APPOINTMENTS_COLLECTION, id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointment(id: string): Promise<void> {
  const path = `${APPOINTMENTS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, APPOINTMENTS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
