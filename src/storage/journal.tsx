import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BackupPhoto } from '@/lib/backup';
import { photoFiles, pickPhoto, type PickSource } from './photoFiles';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/**
 * Carnet de bord : les photos des défis, copiées dans le dossier privé de l'app.
 * Rien n'est envoyé en ligne ; supprimer l'app supprime le carnet.
 * Index des entrées dans AsyncStorage, photos dans `photoFiles` (dossier privé, ou IndexedDB en version web).
 */
const KEY = '@declic/journal/v1';

export type JournalEntry = {
  id: string;
  challengeId: string;
  /** Nom du fichier dans le dossier du carnet (l'URI absolue peut changer d'une installation à l'autre) */
  file: string;
  createdAt: string;
  width?: number;
  height?: number;
};

export type { PickSource };
export type PickResult = { ok: true; entry: JournalEntry } | { ok: false; reason: 'canceled' | 'denied' | 'error' };

type JournalValue = {
  ready: boolean;
  entries: JournalEntry[];
  entriesFor: (challengeId: string) => JournalEntry[];
  uriOf: (entry: JournalEntry) => string;
  addPhoto: (challengeId: string, source: PickSource) => Promise<PickResult>;
  remove: (id: string) => void;
  clear: () => void;
  /** Entrées à sauvegarder, avec les photos en base64 si demandé */
  exportEntries: (withPhotos: boolean) => Promise<BackupPhoto[]>;
  /** Ajoute les entrées d'une sauvegarde absentes du téléphone ; renvoie le nombre de photos restaurées */
  importEntries: (entries: BackupPhoto[]) => Promise<number>;
  /** Poids total des photos du carnet, en octets */
  photosSize: () => number;
};

const JournalContext = createContext<JournalValue | null>(null);

export function JournalProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [ready, setReady] = useState(false);
  const ref = useRef<JournalEntry[]>([]);

  const commit = useCallback((next: JournalEntry[]) => {
    ref.current = next;
    setEntries(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  useEffect(() => {
    photoFiles
      .init()
      .then(() => AsyncStorage.getItem(KEY))
      .then((raw) => {
        if (!raw) return;
        // On écarte les entrées dont le fichier a disparu
        const list = (JSON.parse(raw) as JournalEntry[]).filter((e) => photoFiles.exists(e.file));
        ref.current = list;
        setEntries(list);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const addPhoto = useCallback(
    async (challengeId: string, source: PickSource): Promise<PickResult> => {
      try {
        const picked = await pickPhoto(source);
        if (picked === 'denied') return { ok: false, reason: 'denied' };
        if (!picked) return { ok: false, reason: 'canceled' };

        const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
        const name = `${challengeId}-${id}.${picked.ext}`;
        await photoFiles.save(name, picked);

        const entry: JournalEntry = {
          id,
          challengeId,
          file: name,
          createdAt: new Date().toISOString(),
          width: picked.width,
          height: picked.height,
        };
        commit([entry, ...ref.current]);
        return { ok: true, entry };
      } catch {
        return { ok: false, reason: 'error' };
      }
    },
    [commit],
  );

  const remove = useCallback(
    (id: string) => {
      const entry = ref.current.find((e) => e.id === id);
      if (entry) {
        try {
          photoFiles.remove(entry.file);
        } catch {
          /* fichier déjà absent */
        }
      }
      commit(ref.current.filter((e) => e.id !== id));
    },
    [commit],
  );

  const clear = useCallback(() => {
    try {
      photoFiles.clear();
    } catch {
      /* rien à effacer */
    }
    commit([]);
  }, [commit]);

  const exportEntries = useCallback(async (withPhotos: boolean): Promise<BackupPhoto[]> => {
    const out: BackupPhoto[] = [];
    for (const e of ref.current) {
      if (!withPhotos) {
        out.push(e);
        continue;
      }
      try {
        out.push({ ...e, data: await photoFiles.readBase64(e.file) });
      } catch {
        out.push(e); // photo illisible : on garde au moins l'entrée
      }
    }
    return out;
  }, []);

  const importEntries = useCallback(
    async (incoming: BackupPhoto[]) => {
      const known = new Set(ref.current.map((e) => e.id));
      const added: JournalEntry[] = [];
      for (const { data, ...e } of incoming) {
        if (!e.id || !e.challengeId || known.has(e.id)) continue;
        // Un fichier de sauvegarde vient de l'extérieur : nom de fichier simple uniquement (pas de « ../ »)
        if (typeof e.file !== 'string' || !/^[\w-]+\.[a-z0-9]{2,4}$/i.test(e.file)) continue;
        try {
          if (data && !photoFiles.exists(e.file)) await photoFiles.writeBase64(e.file, data);
          if (photoFiles.exists(e.file)) added.push(e);
        } catch {
          /* photo non restaurable : ignorée */
        }
      }
      if (added.length) {
        const merged = [...ref.current, ...added].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        commit(merged);
      }
      return added.length;
    },
    [commit],
  );

  const photosSize = useCallback(() => ref.current.reduce((n, e) => n + photoFiles.size(e.file), 0), []);

  const value = useMemo<JournalValue>(
    () => ({
      ready,
      entries,
      entriesFor: (cid) => entries.filter((e) => e.challengeId === cid),
      uriOf: (e) => photoFiles.uri(e.file),
      addPhoto,
      remove,
      clear,
      exportEntries,
      importEntries,
      photosSize,
    }),
    [ready, entries, addPhoto, remove, clear, exportEntries, importEntries, photosSize],
  );

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error('useJournal doit être utilisé dans <JournalProvider>');
  return ctx;
}
