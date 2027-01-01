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

/**
 * Saves pictures to the phone and returns a sentence saying where.
 * iPhone: into Photos. Android: into a folder the person chooses, which works inside Expo Go.
 */
export async function download(uris: string[], title: string): Promise<string> {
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
    for (const [i, uri] of uris.entries()) await media.Asset.create((await toCache(uri, names[i])).uri);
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
  for (const [i, uri] of uris.entries()) {
    const source = await toCache(uri, names[i]);
    folder.createFile(names[i], 'image/jpeg').write(await source.bytes());
  }
  return `Saved ${count} to the folder you chose.`;
}
