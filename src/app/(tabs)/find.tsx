import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { store } from '../../data';
import type { Photo } from '../../data/types';
import { Field, Header, Note, Screen, useData } from '../../ui';
import { PhotoGrid } from '../../ui/PhotoGrid';

export default function Find() {
  const [name, setName] = useState('');
  const [found, setFound] = useState<{ photos: Photo[]; error: string }>();
  const visits = useData(async () => Date.now()); // search again after tagging
  useEffect(() => {
    if (!name.trim()) return setFound(undefined);
    let stale = false;
    const wait = setTimeout(() => {
      store
        .searchPhotos(name)
        .then((photos) => !stale && setFound({ photos, error: '' }))
        .catch((e) => !stale && setFound({ photos: [], error: e.message }));
    }, 250);
    return () => {
      stale = true;
      clearTimeout(wait);
    };
  }, [name, visits.data]);

  const count = found?.photos.length;
  return (
    <Screen>
      <Header title="Find someone" />
      <View style={{ paddingHorizontal: 20 }}>
        <Field label="Name of a person" value={name} onChangeText={setName} autoCorrect={false} />
        <Note bad={!!found?.error}>
          {found?.error || (found ? `${count} ${count === 1 ? 'photo' : 'photos'} with ${name.trim()}` : 'Type a name to see the photos they are tagged in.')}
        </Note>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled">{found && <PhotoGrid photos={found.photos} />}</ScrollView>
    </Screen>
  );
}
