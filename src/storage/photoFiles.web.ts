import type { photoFiles as Native, Picked, PickSource } from './photoFiles';

/**
 * Photos du carnet dans un navigateur : base IndexedDB privée au site, sur l'appareil.
 * Rien n'est envoyé. Les photos sont gardées en mémoire (URL d'objet) pour un affichage immédiat.
 */
const DB = 'declic-carnet';
const STORE = 'photos';
/** Grand côté maximal : assez pour le plein écran, sans saturer l'espace du navigateur */
const MAX_SIDE = 2048;

const cache = new Map<string, { blob: Blob; url: string }>();
let opening: Promise<IDBDatabase> | null = null;

const open = () =>
  (opening ??= new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));

/** Écrit puis attend la fin de la transaction : la photo est vraiment enregistrée. */
async function write(action: (store: IDBObjectStore) => void) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

const keep = (name: string, blob: Blob) => {
  const old = cache.get(name);
  if (old) URL.revokeObjectURL(old.url);
  cache.set(name, { blob, url: URL.createObjectURL(blob) });
};

const put = async (name: string, blob: Blob) => {
  // Octets plutôt que Blob : Safari refuse les Blob dans IndexedDB dans certains modes
  const data = await blob.arrayBuffer();
  await write((s) => s.put({ data, type: blob.type }, name));
  keep(name, blob);
};

/** Réduit la photo et retire ses métadonnées (lieu, appareil) en la redessinant. */
async function shrink(file: File): Promise<Picked> {
  const source = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (!blob) throw new Error('canvas');
    return { uri: URL.createObjectURL(blob), ext: 'jpg', width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function pickPhoto(source: PickSource): Promise<Picked | null | 'denied'> {
  const file = await new Promise<File | null>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (source === 'camera') input.setAttribute('capture', 'environment');
    input.style.display = 'none';
    const done = (f: File | null) => {
      input.remove();
      resolve(f);
    };
    input.addEventListener('change', () => done(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => done(null));
    document.body.append(input);
    input.click();
  });
  return file && shrink(file);
}

export const photoFiles: typeof Native = {
  init: async () => {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const r = db.transaction(STORE).objectStore(STORE).openCursor();
      r.onsuccess = () => {
        const c = r.result;
        if (!c) return resolve();
        const { data, type } = c.value as { data: ArrayBuffer; type: string };
        keep(String(c.key), new Blob([data], { type }));
        c.continue();
      };
      r.onerror = () => reject(r.error);
    });
  },
  exists: (name) => cache.has(name),
  uri: (name) => cache.get(name)?.url ?? '',
  size: (name) => cache.get(name)?.blob.size ?? 0,
  save: async (name, picked) => {
    await put(name, await (await fetch(picked.uri)).blob());
    URL.revokeObjectURL(picked.uri);
    // Demande au navigateur de ne pas effacer ces données pour faire de la place
    navigator.storage?.persist?.().catch(() => {});
  },
  readBase64: async (name) => {
    const entry = cache.get(name);
    if (!entry) throw new Error('absent');
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(',')[1]);
      r.onerror = () => reject(r.error);
      r.readAsDataURL(entry.blob);
    });
  },
  writeBase64: async (name, data) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    await put(name, new Blob([bytes], { type: /\.png$/i.test(name) ? 'image/png' : 'image/jpeg' }));
  },
  remove: (name) => {
    const entry = cache.get(name);
    if (entry) URL.revokeObjectURL(entry.url);
    cache.delete(name);
    write((s) => s.delete(name)).catch(() => {});
  },
  clear: () => {
    cache.forEach((x) => URL.revokeObjectURL(x.url));
    cache.clear();
    write((s) => s.clear()).catch(() => {});
  },
};
