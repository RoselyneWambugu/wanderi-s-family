import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import type { LocalImage } from '../data/types';

const LONGEST = 2048; // big enough to print, small enough for the free storage

/** Lets the person choose pictures, shrinking large ones. Returns [] if they cancel. */
export async function pickImages(many: boolean): Promise<LocalImage[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: many,
    quality: 1,
  });
  if (result.canceled) return [];
  const out: LocalImage[] = [];
  for (const asset of result.assets) {
    const context = ImageManipulator.manipulate(asset.uri);
    if (Math.max(asset.width, asset.height) > LONGEST) {
      context.resize(asset.width >= asset.height ? { width: LONGEST } : { height: LONGEST });
    }
    const saved = await (await context.renderAsync()).saveAsync({ compress: 0.85, format: SaveFormat.JPEG });
    out.push({ uri: saved.uri, width: saved.width, height: saved.height });
  }
  return out;
}
