import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import type { Tag } from '../../data/types';
import { download } from '../../lib/download';
import { C } from '../../theme';
import { Button, Field, goBack, Note, Round, Screen, useData } from '../../ui';

export default function PhotoView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width, height } = useWindowDimensions();
  const photo = useData(() => store.getPhoto(id), [id]);
  const tags = useData(() => store.listTags(id), [id]);
  const names = useData(() => store.knownNames(), [id]);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const p = photo.data;
  const ratio = p && p.width && p.height ? p.width / p.height : 1;
  const w = Math.min(width, height * 0.6 * ratio);
  const h = w / ratio;

  const act = async (work: () => Promise<string | void>) => {
    try {
      setMessage((await work()) ?? '');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    }
  };
  const tag = (who: string) =>
    act(async () => {
      if (!spot || !who.trim()) return;
      await store.addTag({ photoId: id, name: who.trim(), ...spot });
      setSpot(null);
      setName('');
      await Promise.all([tags.reload(), names.reload()]);
    });
  const untag = (t: Tag) => {
    const remove = () => act(async () => { await store.removeTag(t.id); await tags.reload(); });
    if (Platform.OS === 'web') return void (window.confirm(`Remove the name ${t.name}?`) && remove());
    Alert.alert(`Remove the name ${t.name}?`, undefined, [{ text: 'Keep', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: remove }]);
  };
  const suggestions = (names.data ?? [])
    .filter((n) => n.toLowerCase().includes(name.trim().toLowerCase()) && !tags.data?.some((t) => t.name === n))
    .slice(0, 8);

  return (
    <Screen border={false}>
      <View style={{ flex: 1, backgroundColor: C.night }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 16 }}>
          <Round icon="chevron-back" label="Back" onPress={goBack} />
          <Round icon="download-outline" label="Download photo" onPress={() => p && act(() => download([p.uri], 'Wanderi photo'))} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled">
          {p && (
            <View style={{ width: w, height: h, alignSelf: 'center' }}>
              <Image source={p.uri} style={{ width: w, height: h }} contentFit="cover" />
              <Pressable
                accessibilityLabel="Tap a person to tag them"
                onPress={({ nativeEvent: e }: any) => {
                  const x = (e.locationX ?? e.offsetX) / w;
                  const y = (e.locationY ?? e.offsetY) / h;
                  setSpot({ x: Math.min(Math.max(x, 0), 1), y: Math.min(Math.max(y, 0), 1) });
                }}
                style={{ position: 'absolute', inset: 0 }}
              />
              {tags.data?.map((t) => (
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
              {spot && (
                <View pointerEvents="none" style={{ position: 'absolute', left: spot.x * w - 22, top: spot.y * h - 22, width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: C.gold }} />
              )}
            </View>
          )}
          {p && (
            <View style={{ paddingHorizontal: 20, paddingTop: 14 }}>
              <Button quiet icon="download-outline" label="Download this photo" onPress={() => act(() => download([p.uri], 'Wanderi photo'))} />
            </View>
          )}
          {photo.data === null && <Text style={{ color: '#fff', padding: 20 }}>This photo could not be found.</Text>}
          <Text accessibilityLiveRegion="polite" style={{ color: C.cream, padding: 20 }}>
            {message || photo.error || tags.error || 'Tap a face to add a name. Hold a name to remove it.'}
          </Text>
          {spot && (
            <View style={{ backgroundColor: C.bg, borderRadius: 24, padding: 18, marginHorizontal: 8, marginBottom: 24 }}>
              <Field label="Who is this?" autoFocus maxLength={80} value={name} onChangeText={setName} onSubmitEditing={() => tag(name)} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {suggestions.map((n) => (
                  <Pressable key={n} accessibilityRole="button" onPress={() => tag(n)} style={{ borderWidth: 2, borderColor: C.line, backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ color: C.ink, fontWeight: '600' }}>{n}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={{ gap: 8 }}>
                <Button label="Save name" onPress={() => tag(name)} />
                <Button quiet label="Cancel" onPress={() => { setSpot(null); setName(''); }} />
              </View>
            </View>
          )}
          <Note bad>{names.error}</Note>
        </ScrollView>
      </View>
    </Screen>
  );
}
