import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { store } from '../../data';
import { download } from '../../lib/download';
import { pickImages } from '../../lib/pick';
import { Button, Field, Header, Note, Round, Screen, useData } from '../../ui';
import { PhotoGrid } from '../../ui/PhotoGrid';

export default function Album() {
  const params = useLocalSearchParams<{ id: string; title?: string }>();
  const { id } = params;
  const [title, setTitle] = useState(params.title ?? 'Album');
  const [draft, setDraft] = useState<string | null>(null); // the new name while renaming
  const [renaming, setRenaming] = useState(false);
  const { data: photos, error, reload } = useData(() => store.listPhotos(id), [id]);
  const [busy, setBusy] = useState<'add' | 'save' | null>(null);
  const [message, setMessage] = useState({ text: '', bad: false });

  const run = async (kind: 'add' | 'save', work: () => Promise<string>) => {
    setBusy(kind);
    setMessage({ text: '', bad: false });
    try {
      setMessage({ text: await work(), bad: false });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : String(e), bad: true });
    }
    setBusy(null);
  };

  const rename = async () => {
    const name = draft?.trim();
    if (!name) return setMessage({ text: 'Type a name for the album.', bad: true });
    setRenaming(true);
    try {
      await store.renameAlbum(id, name);
      setTitle(name);
      setDraft(null);
      setMessage({ text: '', bad: false });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : String(e), bad: true });
    }
    setRenaming(false);
  };

  const add = () =>
    run('add', async () => {
      const images = await pickImages(true);
      let done = 0;
      try {
        for (const image of images) {
          setMessage({ text: `Adding photo ${done + 1} of ${images.length}`, bad: false });
          await store.addPhoto(id, image);
          done++;
        }
      } catch (e) {
        throw new Error(`Added ${done} of ${images.length}. ${e instanceof Error ? e.message : e}`);
      } finally {
        await reload();
      }
      return done ? `Added ${done} ${done === 1 ? 'photo' : 'photos'}.` : '';
    });

  return (
    <Screen>
      <Header back title={title} subtitle={photos ? `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}` : undefined}
        right={draft === null && <Round icon="pencil" label="Rename album" onPress={() => setDraft(title)} />}
      />
      {draft !== null && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 14 }}>
          <Field label="Album name" value={draft} onChangeText={setDraft} maxLength={120} autoFocus onSubmitEditing={rename} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button label="Save name" busy={renaming} onPress={rename} />
            </View>
            <Button quiet label="Cancel" onPress={() => { setDraft(null); setMessage({ text: '', bad: false }); }} />
          </View>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20 }}>
        {!!photos?.length && (
          <View style={{ flex: 1 }}>
            <Button icon="download-outline" label="Download album" busy={busy === 'save'} onPress={() => run('save', () => download(photos.map((p) => p.uri), title, (text) => setMessage({ text, bad: false })))} />
          </View>
        )}
        <View style={{ flex: photos?.length ? undefined : 1 }}>
          <Button quiet label="Add photos" busy={busy === 'add'} onPress={add} />
        </View>
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        <Note bad={message.bad || !!error}>{message.text || error || (!photos && 'Loading photos')}</Note>
      </View>
      {photos && <PhotoGrid photos={photos} />}
    </Screen>
  );
}
