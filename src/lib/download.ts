import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/** A copy of the picture in the cache, whether it lives online or on this phone. */
async function toCache(uri: string, name: string): Promise<File> {
  const target = new File(Paths.cache, name);
  if (target.exists) target.delete();
  if (uri.startsWith('http')) await File.downloadFileAsync(uri, target);
  else await new File(uri).copy(target);
  return target;
}

/** Saves one picture at a time, removing the spare copy, and says how far it got if one fails. */
async function each(uris: string[], names: string[], progress: ((text: string) => void) | undefined, save: (copy: File, name: string) => Promise<void>) {
  for (const [i, uri] of uris.entries()) {
    if (uris.length > 1) progress?.(`Saving photo ${i + 1} of ${uris.length}`);
    try {
      const copy = await toCache(uri, names[i]);
      await save(copy, names[i]);
      copy.delete();
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      throw new Error(uris.length > 1 ? `Saved ${i} of ${uris.length}. ${why}` : why);
    }
  }
}

/**
 * Saves pictures to the phone and returns a sentence saying where.
 * iPhone: into Photos. Android: into a folder the person chooses, which works inside Expo Go.
 */
export async function download(uris: string[], title: string, progress?: (text: string) => void): Promise<string> {
  const safe = title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'Family photos';
  const names = uris.map((_, i) => `${safe} ${i + 1}-${Date.now()}.jpg`);
  const count = `${uris.length} ${uris.length === 1 ? 'photo' : 'photos'}`;

  if (Platform.OS === 'web') {
    for (const uri of uris) window.open(uri, '_blank');
    return `Opened ${count} in new tabs.`;
  }
  if (Platform.OS === 'ios') {
    // Loaded here only: the library is limited inside Expo Go on Android.
    const media: typeof import('expo-media-library') = require('expo-media-library');
    const permission = await media.requestPermissionsAsync(true);
    if (!permission.granted) throw new Error('Allow photo access in Settings to save pictures.');
    await each(uris, names, progress, async (copy) => {
      await media.Asset.create(copy.uri);
    });
    return `Saved ${count} to Photos.`;
  }
  let folder: Directory;
  try {
    folder = await Directory.pickDirectoryAsync();
  } catch (e) {
    // Going back out of the folder chooser is not a fault.
    if (/cancel/i.test(e instanceof Error ? e.message : String(e))) {
      return 'Nothing was saved. To save, choose a folder and tap "Use this folder".';
    }
    throw e;
  }
  await each(uris, names, progress, async (copy, name) => {
    folder.createFile(name, 'image/jpeg').write(await copy.bytes());
  });
  return `Saved ${count} to the folder you chose.`;
}
