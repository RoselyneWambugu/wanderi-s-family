import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import type { Photo } from '../../data/types';
import { C } from '../../theme';
import { Button, Field, Header, Note, PhoneOnlyNote, Screen, useData } from '../../ui';
import { PhotoGrid } from '../../ui/PhotoGrid';

const openAlbum = (id: string, title: string) => router.push({ pathname: '/album/[id]', params: { id, title } });

export default function Albums() {
  const { data: albums, error } = useData(() => store.listAlbums());
  const [naming, setNaming] = useState(false);
  const [title, setTitle] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState(''); // the person being searched for
  const [found, setFound] = useState<{ photos: Photo[]; error: string }>();
  const searching = !!name.trim();
  // `albums` loads again on every visit, so the search does too (a photo may have been tagged).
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
  }, [name, albums]);
  const count = found?.photos.length;

  const create = async () => {
    const name = title.trim();
    if (!name) return setProblem('Give the album a title.');
    if (busy) return;
    setBusy(true);
    try {
      const id = await store.createAlbum(name);
      setNaming(false);
      setTitle('');
      setProblem('');
      openAlbum(id, name);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };

  return (
    <Screen>
      <Header title="Albums" />
      {/* The search box stays put above whatever is listed, so typing never loses the keyboard. */}
      <View style={{ paddingHorizontal: 20 }}>
        <Field label="Search photos by a person's name" value={name} onChangeText={setName} autoCorrect={false} />
        {searching && (
          <>
            <Button quiet label="Clear search" onPress={() => setName('')} />
            <Note bad={!!found?.error}>
              {found ? found.error || `${count} ${count === 1 ? 'photo' : 'photos'} with ${name.trim()}` : 'Searching'}
            </Note>
          </>
        )}
      </View>
      {searching ? (
        found && <PhotoGrid photos={found.photos} />
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
            {naming ? (
              <View style={{ marginBottom: 16, gap: 8 }}>
                <Field label="Album title" autoFocus maxLength={120} value={title} onChangeText={setTitle} onSubmitEditing={create} />
                <Button label="Create album" onPress={create} busy={busy} />
                <Button quiet label="Cancel" onPress={() => setNaming(false)} />
              </View>
            ) : (
              <View style={{ marginBottom: 16 }}>
                <Button label="New album" onPress={() => setNaming(true)} />
              </View>
            )}
            <Note bad>{problem || error}</Note>
            {!albums && !error && <Note>Loading albums</Note>}
          {albums?.length === 0 && <Note>No albums yet.</Note>}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {albums?.map((album) => (
                <Pressable key={album.id} accessibilityRole="button" onPress={() => openAlbum(album.id, album.title)} style={{ width: '48%', marginBottom: 18 }}>
                  <Image source={album.cover} style={{ aspectRatio: 1, borderRadius: 18, backgroundColor: C.pale }} contentFit="cover" />
                  <Text style={{ fontWeight: '700', marginTop: 8, color: C.ink }}>{album.title}</Text>
                  <Text style={{ color: C.mute, fontSize: 13 }}>{album.count} {album.count === 1 ? 'photo' : 'photos'}</Text>
                </Pressable>
              ))}
            </View>
          <PhoneOnlyNote />
        </ScrollView>
      )}
    </Screen>
  );
}
