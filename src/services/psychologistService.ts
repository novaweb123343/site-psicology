import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { OperationType, db, handleFirestoreError, storage } from '../firebase';
import { EMAIL_REGEX, isSafeUrl } from '../types/profile';
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  PSYCHOLOGIST_LIMITS,
  PsychologistDemo,
  PsychologistInput,
  PsychologistStatus,
  isValidHexColor,
  isValidSlug,
  slugifyName,
} from '../types/psychologist';

const COLLECTION = 'psychologists';
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PORTRAIT_DIMENSION = 960;

function clamp(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function sanitizeSpecialties(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const clean = clamp(raw, PSYCHOLOGIST_LIMITS.specialtyItem);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= PSYCHOLOGIST_LIMITS.maxSpecialties) break;
  }
  return out;
}

function mapDocToPsychologist(id: string, data: Record<string, unknown>): PsychologistDemo {
  const createdTs = data.createdAt as { toDate?: () => Date } | undefined;
  const updatedTs = data.updatedAt as { toDate?: () => Date } | undefined;
  const rawSpecialties = Array.isArray(data.specialties) ? data.specialties : [];

  return {
    id: typeof data.id === 'string' && data.id ? data.id : id,
    slug: typeof data.slug === 'string' && data.slug ? data.slug : id,
    name: String(data.name || ''),
    professionalTitle: String(data.professionalTitle || ''),
    profilePhoto:
      typeof data.profilePhoto === 'string' && isSafeUrl(data.profilePhoto)
        ? data.profilePhoto
        : '',
    biography: String(data.biography || ''),
    specialties: rawSpecialties
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, PSYCHOLOGIST_LIMITS.maxSpecialties),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    address: String(data.address || ''),
    primaryColor:
      typeof data.primaryColor === 'string' && isValidHexColor(data.primaryColor)
        ? data.primaryColor
        : DEFAULT_PRIMARY_COLOR,
    secondaryColor:
      typeof data.secondaryColor === 'string' && isValidHexColor(data.secondaryColor)
        ? data.secondaryColor
        : DEFAULT_SECONDARY_COLOR,
    status: data.status === 'disabled' ? 'disabled' : 'published',
    createdAt: createdTs?.toDate ? createdTs.toDate() : null,
    updatedAt: updatedTs?.toDate ? updatedTs.toDate() : null,
  };
}

function sanitizeInputPayload(input: PsychologistInput) {
  const name = clamp(input.name, PSYCHOLOGIST_LIMITS.name);
  const professionalTitle = clamp(input.professionalTitle, PSYCHOLOGIST_LIMITS.professionalTitle);
  const email = clamp(input.email.toLowerCase(), PSYCHOLOGIST_LIMITS.email);
  const phone = clamp(input.phone, PSYCHOLOGIST_LIMITS.phone);
  const address = clamp(input.address, PSYCHOLOGIST_LIMITS.address);
  const biography = clamp(input.biography, PSYCHOLOGIST_LIMITS.biography);
  const rawPhoto = input.profilePhoto.trim();
  const profilePhoto = rawPhoto && isSafeUrl(rawPhoto) ? rawPhoto : '';
  const primaryColor = isValidHexColor(input.primaryColor)
    ? input.primaryColor.trim()
    : DEFAULT_PRIMARY_COLOR;
  const secondaryColor = isValidHexColor(input.secondaryColor)
    ? input.secondaryColor.trim()
    : DEFAULT_SECONDARY_COLOR;
  const specialties = sanitizeSpecialties(input.specialties);
  const status: PsychologistStatus = input.status === 'disabled' ? 'disabled' : 'published';

  if (name.length < 2) {
    throw new Error('Informe o nome completo da profissional (mínimo 2 caracteres).');
  }
  if (professionalTitle.length < 2) {
    throw new Error('Informe o título profissional (ex: Psicóloga Clínica).');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Informe um e-mail de contato válido.');
  }
  if (phone.length < 6) {
    throw new Error('Informe um telefone de contato válido.');
  }
  if (rawPhoto && !isSafeUrl(rawPhoto)) {
    throw new Error('O link da foto deve começar com https:// ou /');
  }

  return {
    name,
    professionalTitle,
    profilePhoto,
    biography,
    specialties,
    email,
    phone,
    address,
    primaryColor,
    secondaryColor,
    status,
  };
}

/**
 * Single-read O(1) lookup for /demo/:slug.
 * Returns null if the slug is invalid, missing, or disabled (when visitor is not admin).
 */
export async function getPsychologistBySlug(slug: string): Promise<PsychologistDemo | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!isValidSlug(cleanSlug)) return null;

  try {
    const snap = await getDoc(doc(db, COLLECTION, cleanSlug));
    if (!snap.exists()) return null;
    return mapDocToPsychologist(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === 'permission-denied') {
      // Unpublished/missing document for non-admin visitor
      return null;
    }
    throw error;
  }
}

/**
 * Bounded admin query supporting 250+ demos cleanly without real-time fan-out.
 */
export async function listPsychologists(maxItems = 300): Promise<PsychologistDemo[]> {
  try {
    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToPsychologist(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION);
  }
}

/**
 * Generates a unique slug in Firestore (checks collisions and appends -2, -3, ...).
 */
export async function generateAvailableSlug(
  baseNameOrSlug: string,
  knownSlugs?: Set<string>
): Promise<string> {
  const base = slugifyName(baseNameOrSlug) || 'psicologa';

  for (let i = 1; i < 200; i += 1) {
    const suffix = i === 1 ? '' : `-${i}`;
    const maxBase = PSYCHOLOGIST_LIMITS.slugMax - suffix.length;
    const candidate = `${base.slice(0, maxBase).replace(/-+$/g, '')}${suffix}`;
    if (knownSlugs?.has(candidate)) {
      continue;
    }
    const existingSnap = await getDoc(doc(db, COLLECTION, candidate));
    if (!existingSnap.exists()) {
      return candidate;
    }
  }

  return `${base.slice(0, 66).replace(/-+$/g, '')}-${Date.now().toString(36)}`;
}

export async function createPsychologist(
  input: PsychologistInput,
  knownSlugs?: Set<string>
): Promise<PsychologistDemo> {
  const clean = sanitizeInputPayload(input);
  const desiredBase = input.slug?.trim() ? input.slug : clean.name;
  const slug = await generateAvailableSlug(desiredBase, knownSlugs);
  const path = `${COLLECTION}/${slug}`;

  try {
    await setDoc(doc(db, COLLECTION, slug), {
      id: slug,
      slug,
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: slug,
      slug,
      ...clean,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePsychologist(
  slug: string,
  input: PsychologistInput
): Promise<PsychologistDemo> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!isValidSlug(cleanSlug)) {
    throw new Error('Identificador (slug) inválido.');
  }
  const clean = sanitizeInputPayload(input);
  const path = `${COLLECTION}/${cleanSlug}`;

  try {
    await updateDoc(doc(db, COLLECTION, cleanSlug), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return {
      id: cleanSlug,
      slug: cleanSlug,
      ...clean,
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setPsychologistStatus(
  slug: string,
  status: PsychologistStatus
): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  const path = `${COLLECTION}/${cleanSlug}`;
  try {
    await updateDoc(doc(db, COLLECTION, cleanSlug), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePsychologist(slug: string): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  const path = `${COLLECTION}/${cleanSlug}`;
  try {
    await deleteDoc(doc(db, COLLECTION, cleanSlug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  // Best-effort cleanup of per-psychologist Storage photos
  for (const ext of ['webp', 'jpg', 'png', 'jpeg'] as const) {
    try {
      await deleteObject(storageRef(storage, `psychologists/${cleanSlug}/profile.${ext}`));
    } catch {
      // Ignore missing variants or storage rule restrictions
    }
  }
}

async function compressImage(
  file: File
): Promise<{ blob: Blob; ext: 'webp' | 'jpg'; contentType: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
      el.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_PORTRAIT_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Navegador não conseguiu processar a imagem.');
    ctx.drawImage(img, 0, 0, width, height);

    const toBlob = (type: string, quality: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

    const webpBlob = await toBlob('image/webp', 0.85);
    if (webpBlob && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, ext: 'webp', contentType: 'image/webp' };
    }

    const jpegBlob = await toBlob('image/jpeg', 0.86);
    if (!jpegBlob) throw new Error('Falha ao otimizar a imagem.');
    return { blob: jpegBlob, ext: 'jpg', contentType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export class PsychologistStorageError extends Error {
  needsRulesSetup: boolean;
  constructor(message: string, needsRulesSetup = false) {
    super(message);
    this.name = 'PsychologistStorageError';
    this.needsRulesSetup = needsRulesSetup;
  }
}

/**
 * Uploads an isolated portrait strictly to psychologists/{slug}/profile.{ext}
 */
export async function uploadPsychologistPhoto(slug: string, file: File): Promise<string> {
  const cleanSlug = slugifyName(slug);
  if (!isValidSlug(cleanSlug)) {
    throw new PsychologistStorageError('Informe o nome ou identificador antes de enviar a foto.');
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new PsychologistStorageError('Envie uma imagem nos formatos JPG, PNG ou WebP.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new PsychologistStorageError('A imagem deve ter no máximo 10 MB.');
  }

  const { blob, ext, contentType } = await compressImage(file);
  const path = `psychologists/${cleanSlug}/profile.${ext}`;
  const targetRef = storageRef(storage, path);

  try {
    await uploadBytes(targetRef, blob, {
      contentType,
      cacheControl: 'public,max-age=86400',
    });
    const url = await getDownloadURL(targetRef);
    if (!isSafeUrl(url)) {
      throw new PsychologistStorageError('URL da imagem excedeu o limite de segurança.');
    }
    // Append cache-buster so replacing psychologists/{slug}/profile.webp updates immediately
    const sep = url.includes('?') ? '&' : '?';
    const busted = `${url}${sep}v=${Date.now()}`;
    return busted.length <= PSYCHOLOGIST_LIMITS.profilePhoto ? busted : url;
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (
      code === 'storage/unauthorized' ||
      code === 'storage/unauthenticated' ||
      code === 'storage/bucket-not-found' ||
      code === 'storage/unknown'
    ) {
      throw new PsychologistStorageError(
        'O Firebase Storage ainda precisa receber as regras de storage.rules no Firebase Console (Storage → Rules) para aceitar envios diretos. Você também pode colar um link https:// de imagem abaixo.',
        true
      );
    }
    if (code === 'storage/quota-exceeded') {
      throw new PsychologistStorageError('Limite de armazenamento do Firebase Storage atingido.');
    }
    throw new PsychologistStorageError(
      'Não foi possível enviar a foto agora. Tente novamente ou use um link https://.'
    );
  }
}
