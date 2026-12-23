import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

/** Photos du carnet sur téléphone : fichiers dans `<documents>/carnet/`. Version navigateur : photoFiles.web.ts */
export type PickSource = 'camera' | 'library';
export type Picked = { uri: string; ext: string; width?: number; height?: number };

const DIR = 'carnet';

const folder = () => {
  const dir = new Directory(Paths.document, DIR);
  dir.create({ idempotent: true, intermediates: true });
  return dir;
};

/** `null` : choix annulé ; `denied` : appareil photo refusé */
export async function pickPhoto(source: PickSource): Promise<Picked | null | 'denied'> {
  // La galerie passe par le sélecteur de photos du système : aucune autorisation à demander
  // (et aucun accès à toute la photothèque). Seul l'appareil photo demande l'accord.
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return 'denied';
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, exif: false };
  const result =
    source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets?.length) return null;
  const { uri, width, height } = result.assets[0];
  const ext = (uri.split('.').pop() ?? 'jpg').split('?')[0].toLowerCase();
  return { uri, width, height, ext: ext.length <= 4 ? ext : 'jpg' };
}

export const photoFiles = {
  init: async (): Promise<void> => {
    folder();
  },
  exists: (name: string) => new File(folder(), name).exists,
  uri: (name: string) => new File(Paths.document, DIR, name).uri,
  size: (name: string) => new File(folder(), name).size,
  save: async (name: string, picked: Picked) => {
    await new File(picked.uri).copy(new File(folder(), name));
  },
  readBase64: (name: string): Promise<string> => new File(folder(), name).base64(),
  writeBase64: async (name: string, data: string) => {
    const target = new File(folder(), name);
    target.create({ overwrite: true });
    await target.write(data, { encoding: 'base64' });
  },
  remove: (name: string) => {
    const f = new File(folder(), name);
    if (f.exists) f.delete();
  },
  clear: () => {
    const dir = new Directory(Paths.document, DIR);
    if (dir.exists) dir.delete();
  },
};
