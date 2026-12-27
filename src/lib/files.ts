import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import type { LocalImage } from '../data/types';

export async function readBytes(uri: string): Promise<ArrayBuffer> {
  if (Platform.OS === 'web') return (await fetch(uri)).arrayBuffer();
  return new File(uri).arrayBuffer();
}

/** Copies a picked picture out of the temporary cache so it is not cleared away. */
export async function keepImage(image: LocalImage): Promise<string> {
  if (Platform.OS === 'web') return image.uri;
  const folder = new Directory(Paths.document, 'photos');
  folder.create({ idempotent: true, intermediates: true });
  const target = new File(folder, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`);
  await new File(image.uri).copy(target);
  return target.uri;
}
