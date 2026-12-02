import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_PROFILE } from '../data/defaultProfile';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PsychologistProfile } from '../types/profile';

const PROFILE_COLLECTION = 'site_config';
const PROFILE_DOC_ID = 'profile';
const PROFILE_PATH = `${PROFILE_COLLECTION}/${PROFILE_DOC_ID}`;

function sanitizeField(value: string, fallback: string, minLen: number, maxLen: number): string {
  const trimmed = (value ?? '').trim();
  if (trimmed.length < minLen) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

export async function fetchClinicProfile(): Promise<PsychologistProfile | null> {
  try {
    const snap = await getDoc(doc(db, PROFILE_COLLECTION, PROFILE_DOC_ID));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<PsychologistProfile>;
    return {
      nome: data.nome || DEFAULT_PROFILE.nome,
      crp: data.crp || DEFAULT_PROFILE.crp,
      formacao: data.formacao || DEFAULT_PROFILE.formacao,
      especializacoes: data.especializacoes || DEFAULT_PROFILE.especializacoes,
      apresentacao: data.apresentacao || DEFAULT_PROFILE.apresentacao,
      abordagem: data.abordagem || DEFAULT_PROFILE.abordagem,
      instagram: data.instagram || DEFAULT_PROFILE.instagram,
      heroPhotoUrl: data.heroPhotoUrl || DEFAULT_PROFILE.heroPhotoUrl,
      aboutPhotoUrl: data.aboutPhotoUrl || DEFAULT_PROFILE.aboutPhotoUrl,
      brainModelUrl: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, PROFILE_PATH);
  }
}

export async function saveClinicProfile(
  profile: PsychologistProfile,
  adminUid: string
): Promise<PsychologistProfile> {
  const sanitized: PsychologistProfile = {
    nome: sanitizeField(profile.nome, DEFAULT_PROFILE.nome, 2, 120),
    crp: sanitizeField(profile.crp, DEFAULT_PROFILE.crp, 2, 40),
    formacao: sanitizeField(profile.formacao, DEFAULT_PROFILE.formacao, 2, 300),
    especializacoes: sanitizeField(
      profile.especializacoes,
      DEFAULT_PROFILE.especializacoes,
      2,
      600
    ),
    apresentacao: sanitizeField(profile.apresentacao, DEFAULT_PROFILE.apresentacao, 2, 1200),
    abordagem: sanitizeField(profile.abordagem, DEFAULT_PROFILE.abordagem, 2, 800),
    instagram: sanitizeField(profile.instagram, DEFAULT_PROFILE.instagram, 1, 80),
    heroPhotoUrl: (profile.heroPhotoUrl || DEFAULT_PROFILE.heroPhotoUrl).slice(0, 250000),
    aboutPhotoUrl: (profile.aboutPhotoUrl || DEFAULT_PROFILE.aboutPhotoUrl).slice(0, 250000),
    brainModelUrl: '',
  };

  try {
    await setDoc(doc(db, PROFILE_COLLECTION, PROFILE_DOC_ID), {
      nome: sanitized.nome,
      crp: sanitized.crp,
      formacao: sanitized.formacao,
      especializacoes: sanitized.especializacoes,
      apresentacao: sanitized.apresentacao,
      abordagem: sanitized.abordagem,
      instagram: sanitized.instagram,
      heroPhotoUrl: sanitized.heroPhotoUrl,
      aboutPhotoUrl: sanitized.aboutPhotoUrl,
      updatedByUid: adminUid,
      updatedAt: serverTimestamp(),
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PROFILE_PATH);
  }
}

export function compressImageToDataUrl(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível processar a imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
