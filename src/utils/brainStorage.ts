const DB_NAME = 'psych_brain_model_db';
const STORE_NAME = 'models';
const MODEL_KEY = 'custom_brain_glb';

/**
 * Checks whether an ArrayBuffer begins with the binary glTF ("glTF") magic header.
 */
function isGlbBuffer(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false;
  const view = new DataView(buffer);
  return (
    view.getUint8(0) === 0x67 && // g
    view.getUint8(1) === 0x6c && // l
    view.getUint8(2) === 0x54 && // T
    view.getUint8(3) === 0x46    // F
  );
}

async function extractGlbBuffer(value: unknown): Promise<ArrayBuffer | null> {
  if (value instanceof ArrayBuffer) {
    return isGlbBuffer(value) ? value : null;
  }
  if (value instanceof Uint8Array) {
    const sliced = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
    if (sliced instanceof ArrayBuffer && isGlbBuffer(sliced)) return sliced;
    return null;
  }
  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    const buf = await value.arrayBuffer();
    return isGlbBuffer(buf) ? buf : null;
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of ['buffer', 'data', 'bytes', 'file', 'blob']) {
      if (key in record) {
        const found = await extractGlbBuffer(record[key]);
        if (found) return found;
      }
    }
  }
  return null;
}

function openDb(name: string, createStore = false): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = createStore ? indexedDB.open(name, 1) : indexedDB.open(name);
    if (createStore) {
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
    }
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function scanDatabaseForGlb(name: string): Promise<ArrayBuffer | null> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDb(name, false);
    const storeNames = Array.from(db.objectStoreNames);
    for (const storeName of storeNames) {
      const found = await new Promise<ArrayBuffer | null>((resolve) => {
        try {
          const tx = db!.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const req = store.getAll();
          req.onsuccess = async () => {
            const values = Array.isArray(req.result) ? req.result : [];
            for (const item of values) {
              const buf = await extractGlbBuffer(item);
              if (buf) {
                resolve(buf);
                return;
              }
            }
            resolve(null);
          };
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      if (found) return found;
    }
    return null;
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

/**
 * Loads a locally stored .glb brain model from IndexedDB.
 * Also scans other non-Firebase databases on the same origin to automatically
 * recover a previously uploaded .glb file from the browser cache.
 */
export async function loadSavedBrainModel(): Promise<ArrayBuffer | null> {
  if (typeof indexedDB === 'undefined') return null;

  // 1. Check canonical store first
  const direct = await scanDatabaseForGlb(DB_NAME);
  if (direct) return direct;

  // 2. Auto-recover any previously saved .glb stored in an older DB name on this origin
  if (typeof indexedDB.databases === 'function') {
    try {
      const dbs = await indexedDB.databases();
      for (const info of dbs) {
        const name = info.name;
        if (!name || name === DB_NAME) continue;
        if (/^firebase/i.test(name)) continue;
        const recovered = await scanDatabaseForGlb(name);
        if (recovered) return recovered;
      }
    } catch {
      // Ignore browser restrictions on indexedDB.databases()
    }
  }

  return null;
}

/**
 * Saves a user-selected .glb buffer into local IndexedDB so it persists across refreshes.
 */
export async function saveBrainModel(buffer: ArrayBuffer): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  let db: IDBDatabase | null = null;
  try {
    db = await openDb(DB_NAME, true);
    if (!db.objectStoreNames.contains(STORE_NAME)) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(buffer.slice(0), MODEL_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    window.dispatchEvent(new CustomEvent('brain-model-updated'));
  } catch {
    // Ignore storage quota or private-browsing errors
  } finally {
    db?.close();
  }
}

/**
 * Deletes any locally cached .glb brain model from IndexedDB.
 */
export async function clearSavedBrainModel(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  let db: IDBDatabase | null = null;
  try {
    db = await openDb(DB_NAME, true);
    if (!db.objectStoreNames.contains(STORE_NAME)) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(MODEL_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    window.dispatchEvent(new CustomEvent('brain-model-updated'));
  } catch {
    // Ignore IndexedDB errors
  } finally {
    db?.close();
  }
}

/**
 * Validates that a user-selected File is a readable .glb or .gltf 3D model.
 */
export function validateGlbFile(file: File): { valid: boolean; error?: string } {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith('.glb') && !lower.endsWith('.gltf')) {
    return { valid: false, error: 'Selecione um arquivo .glb ou .gltf válido.' };
  }
  if (file.size === 0) {
    return { valid: false, error: 'O arquivo selecionado está vazio.' };
  }
  if (file.size > 50 * 1024 * 1024) {
    return { valid: false, error: 'O modelo deve ter no máximo 50 MB para carregar rápido.' };
  }
  return { valid: true };
}

/**
 * Validates the binary glTF magic header for .glb files (allows JSON .gltf files).
 */
export function isValidGlbOrGltfBuffer(fileName: string, buffer: ArrayBuffer): boolean {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.glb')) {
    return isGlbBuffer(buffer);
  }
  if (lower.endsWith('.gltf')) {
    try {
      const sample = new TextDecoder().decode(new Uint8Array(buffer.slice(0, 64))).trimStart();
      return sample.startsWith('{');
    } catch {
      return false;
    }
  }
  return false;
}

