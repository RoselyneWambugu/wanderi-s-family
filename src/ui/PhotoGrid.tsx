import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import type { Photo } from '../data/types';
import { setGallery } from '../lib/gallery';
import { C } from '../theme';

export function PhotoGrid({ photos }: { photos: Photo[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {photos.map((photo, i) => (
        <Pressable
          key={photo.id}
          accessibilityRole="button"
          accessibilityLabel={`Open photo ${i + 1}`}
          onPress={() => {
            setGallery(photos);
            router.push({ pathname: '/photo/[id]', params: { id: photo.id } });
          }}
          style={{ width: '33.333%', aspectRatio: 1, padding: 1.5 }}
        >
          <Image source={photo.uri} style={{ flex: 1, backgroundColor: C.pale }} contentFit="cover" recyclingKey={photo.id} />
        </Pressable>
      ))}
    </View>
  );
}
