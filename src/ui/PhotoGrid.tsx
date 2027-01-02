import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable } from 'react-native';
import type { Photo } from '../data/types';
import { setGallery } from '../lib/gallery';
import { C } from '../theme';

/** Scrolls by itself and only draws the photos near the screen, so large albums stay quick. */
export function PhotoGrid({ photos }: { photos: Photo[] }) {
  return (
    <FlatList
      style={{ flex: 1 }}
      data={photos}
      numColumns={3}
      keyExtractor={(photo) => photo.id}
      initialNumToRender={18}
      windowSize={7}
      renderItem={({ item: photo, index }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open photo ${index + 1}`}
          onPress={() => {
            setGallery(photos);
            router.push({ pathname: '/photo/[id]', params: { id: photo.id } });
          }}
          style={{ width: '33.333%', aspectRatio: 1, padding: 1.5 }}
        >
          <Image source={photo.uri} style={{ flex: 1, backgroundColor: C.pale }} contentFit="cover" recyclingKey={photo.id} />
        </Pressable>
      )}
    />
  );
}
