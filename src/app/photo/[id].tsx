import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Dimensions, FlatList, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import type { Photo, Tag } from '../../data/types';
import { download } from '../../lib/download';
import { galleryFor } from '../../lib/gallery';
import { C } from '../../theme';
import { Button, Field, goBack, Note, Round, Screen, useData } from '../../ui';
import { confirmDelete } from '../../ui/confirm';
import { ZoomViewer } from '../../ui/ZoomViewer';

export default function PhotoView() {
  const { id: opened } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  // The whole screen's height: the keyboard opening must not resize the photo.
  const { height } = Dimensions.get('screen');
  const [gallery] = useState(() => galleryFor(opened));
  const [index, setIndex] = useState(() => Math.max(gallery.findIndex((x) => x.id === opened), 0));
  const id = gallery[index]?.id ?? opened;
  const single = useData(async () => (gallery.length ? null : store.getPhoto(opened)), [opened]);
  const photos: Photo[] = gallery.length ? gallery : single.data ? [single.data] : [];
  const p = photos[gallery.length ? index : 0];
  const tags = useData(() => store.listTags(id), [id]);
  const names = useData(() => store.knownNames(), [id]);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [tagging, setTagging] = useState(false); // a tap names a face instead of opening the photo
  const [viewing, setViewing] = useState(false);
  const saving = useRef(false); // a second tap must not save the name twice
  const stopTagging = () => {
    setTagging(false);
    setSpot(null);
    setName('');
  };
  const pages = useRef<FlatList<Photo>>(null);
  const pageHeight = height * 0.55;
  const shownTags = (tags.data ?? []).filter((t) => t.photoId === id);

  const show = (next: number) => {
    if (next === index || next < 0 || next >= photos.length) return;
    setIndex(next);
    stopTagging();
    setMessage('');
  };
  const step = (by: number) => {
    const next = index + by;
    if (next < 0 || next >= photos.length) return;
    pages.current?.scrollToIndex({ index: next });
    show(next);
  };

  const act = async (work: () => Promise<string | void>) => {
    try {
      setMessage((await work()) ?? '');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    }
  };
  const tag = (who: string) =>
    act(async () => {
      if (!spot || !who.trim() || saving.current) return;
      saving.current = true;
      try {
        await store.addTag({ photoId: id, name: who.trim(), ...spot });
        stopTagging();
        await Promise.all([tags.reload(), names.reload()]);
      } finally {
        saving.current = false;
      }
    });
  const untag = (t: Tag) => {
    const remove = () => act(async () => { await store.removeTag(t.id); await tags.reload(); });
    if (Platform.OS === 'web') return void (window.confirm(`Remove the name ${t.name}?`) && remove());
    Alert.alert(`Remove the name ${t.name}?`, undefined, [{ text: 'Keep', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: remove }]);
  };
  const suggestions = (names.data ?? [])
    .filter((n) => n.toLowerCase().includes(name.trim().toLowerCase()) && !shownTags.some((t) => t.name === n))
    .slice(0, 8);

  const page = ({ item, index: at }: { item: Photo; index: number }) => {
    const ratio = item.width && item.height ? item.width / item.height : 1;
    const w = Math.min(width, pageHeight * ratio);
    const h = w / ratio;
    const current = at === (gallery.length ? index : 0);
    return (
      <View style={{ width, height: pageHeight, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: w, height: h }}>
          <Image source={item.uri} style={{ width: w, height: h }} contentFit="cover" />
          <Pressable
            accessibilityLabel={current ? (tagging ? 'Tap a person to tag them' : 'Open full screen') : undefined}
            onPress={({ nativeEvent: e }: any) => {
              if (!tagging) return setViewing(true);
              const x = (e.locationX ?? e.offsetX) / w;
              const y = (e.locationY ?? e.offsetY) / h;
              setSpot({ x: Math.min(Math.max(x, 0), 1), y: Math.min(Math.max(y, 0), 1) });
            }}
            style={{ position: 'absolute', inset: 0 }}
          />
          {current && shownTags.map((t) => (
            <Pressable
              key={t.id}
              accessibilityLabel={`${t.name}. Hold to remove`}
              onLongPress={() => untag(t)}
              style={{ position: 'absolute', left: t.x * w - 60, top: t.y * h + 8, width: 120, alignItems: 'center' }}
            >
              <Text numberOfLines={1} style={{ backgroundColor: '#fff', color: C.ink, fontWeight: '700', fontSize: 13, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, overflow: 'hidden' }}>
                {t.name}
              </Text>
            </Pressable>
          ))}
          {current && spot && (
            <View pointerEvents="none" style={{ position: 'absolute', left: spot.x * w - 22, top: spot.y * h - 22, width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: C.gold }} />
          )}
        </View>
      </View>
    );
  };

  return (
    <Screen border={false} avoidKeyboard={false}>
      <View style={{ flex: 1, backgroundColor: C.night }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 16 }}>
          <Round icon="chevron-back" label="Back" onPress={goBack} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Round icon="pricetag-outline" label="Name a person" filled={tagging} onPress={() => (tagging ? stopTagging() : setTagging(true))} />
            <Round icon="trash-outline" label="Delete photo" onPress={() => p && confirmDelete('Delete this photo?', 'It will be removed from the album for everyone.', () => act(async () => { await store.removePhoto(p.id); goBack(); }))} />
            <Round icon="download-outline" label="Download photo" onPress={() => p && act(() => download([p.uri], 'Wanderi photo'))} />
          </View>
        </View>
        {spot && (
          // Above the photo, so the keyboard never covers it and nothing has to move out of its way.
          <View style={{ backgroundColor: C.bg, borderRadius: 24, padding: 14, marginHorizontal: 8, marginBottom: 10 }}>
            <Field label="Who is this?" autoFocus maxLength={80} value={name} onChangeText={setName} onSubmitEditing={() => tag(name)} />
            {suggestions.length > 0 && (
              <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
                {suggestions.map((n) => (
                  <Pressable key={n} accessibilityRole="button" onPress={() => tag(n)} style={{ borderWidth: 2, borderColor: C.line, backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ color: C.ink, fontWeight: '600' }}>{n}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button label="Save name" onPress={() => tag(name)} />
              </View>
              <Button quiet label="Cancel" onPress={stopTagging} />
            </View>
          </View>
        )}
        <ScrollView keyboardShouldPersistTaps="handled">
          {photos.length > 0 && (
            <FlatList
              ref={pages}
              data={photos}
              extraData={[index, spot, tags.data, tagging]}
              keyExtractor={(item) => item.id}
              renderItem={page}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={gallery.length ? index : 0}
              getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
              onScroll={(e) => {
                const x = e.nativeEvent.contentOffset.x / width;
                if (Math.abs(x - Math.round(x)) < 0.01) show(Math.round(x));
              }}
              scrollEventThrottle={16}
              initialNumToRender={1}
              windowSize={3}
            />
          )}
          {photos.length > 1 && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 }}>
              <Round icon="arrow-back" label="Previous photo" onPress={() => step(-1)} />
              <Text style={{ color: C.cream }}>{index + 1} of {photos.length}</Text>
              <Round icon="arrow-forward" label="Next photo" onPress={() => step(1)} />
            </View>
          )}
          {!gallery.length && single.data === null && <Text style={{ color: '#fff', padding: 20 }}>This photo could not be found.</Text>}
          {tagging && !spot && <Text style={{ color: C.cream, textAlign: 'center', paddingTop: 16 }}>Tap a face to name them</Text>}
          {/* Only shown when there is something to report, such as where a download went. */}
          {!!(message || single.error || tags.error) && (
            <Text accessibilityLiveRegion="polite" style={{ color: C.cream, padding: 20 }}>
              {message || single.error || tags.error}
            </Text>
          )}
          <Note bad>{names.error}</Note>
        </ScrollView>
      </View>
      {viewing && p && <ZoomViewer photo={p} onClose={() => setViewing(false)} />}
    </Screen>
  );
}
