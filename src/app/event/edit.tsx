import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import type { LocalImage } from '../../data/types';
import { clock, longDate } from '../../lib/dates';
import { pickImages } from '../../lib/pick';
import { refreshReminders } from '../../lib/reminders';
import { C } from '../../theme';
import { Button, Field, goBack, Header, Note, Screen } from '../../ui';

const noon = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(12, 0, 0, 0);
  return d;
};

export default function EditEvent() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [text, setText] = useState({ title: '', location: '', host: '', description: '' });
  const [when, setWhen] = useState(noon);
  const [yearly, setYearly] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [picked, setPicked] = useState<LocalImage>();
  const [picking, setPicking] = useState<'date' | 'time' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(!id);

  useEffect(() => {
    if (!id) return;
    store
      .listEvents()
      .then((events) => {
        const e = events.find((x) => x.id === id);
        if (!e) return setError('This event could not be found.');
        setText({ title: e.title, location: e.location, host: e.host, description: e.description });
        setWhen(new Date(e.startsAt));
        setYearly(e.yearly);
        setImage(e.image);
        setReady(true);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const field = (key: keyof typeof text) => ({ value: text[key], onChangeText: (v: string) => setText((t) => ({ ...t, [key]: v })) });

  // Android's picker is a pop-up: open it once per tap. Drawing it as part of the
  // screen reopens it on every redraw, which makes it flash.
  const choose = (mode: 'date' | 'time') => {
    if (Platform.OS !== 'android') return setPicking(mode);
    DateTimePickerAndroid.open({
      value: when,
      mode,
      onChange: (event, value) => {
        if (value && event.type === 'set') setWhen(value);
      },
    });
  };

  const save = async () => {
    if (!text.title.trim()) return setError('Give the event a name.');
    setBusy(true);
    setError('');
    try {
      await store.saveEvent({ id, ...text, title: text.title.trim(), startsAt: when.toISOString(), yearly, image }, picked);
      store.listEvents().then(refreshReminders).catch(() => {});
      goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const shown = picked?.uri ?? image;
  return (
    <Screen>
      <Header back title={id ? 'Edit event' : 'New event'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={shown ? 'Change the picture' : 'Add a picture'}
          onPress={() => pickImages(false).then((p) => p[0] && setPicked(p[0])).catch((e) => setError(e.message))}
          style={{ height: 150, borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderStyle: 'dashed', borderColor: C.primary, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}
        >
          {shown ? <Image source={shown} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : <Text style={{ color: C.primary, fontWeight: '700' }}>Add a picture</Text>}
        </Pressable>
        <Field label="Event name" maxLength={120} {...field('title')} />
        <View style={{ gap: 8, marginBottom: 12 }}>
          <Button quiet icon="calendar-outline" label={longDate(when)} onPress={() => choose('date')} />
          <Button quiet icon="time-outline" label={clock(when)} onPress={() => choose('time')} />
        </View>
        {picking && Platform.OS === 'ios' && (
          <View>
            <DateTimePicker
              value={when}
              mode={picking}
              display="spinner"
              onChange={(event, value) => {
                if (value && event.type !== 'dismissed') setWhen(value);
              }}
            />
            <Button quiet label="Done" onPress={() => setPicking(null)} />
          </View>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
          <Text style={{ fontWeight: '600', color: C.ink }}>Repeats every year</Text>
          <Switch accessibilityLabel="Repeats every year" value={yearly} onValueChange={setYearly} trackColor={{ true: C.primary }} thumbColor="#fff" />
        </View>
        <Field label="Where" maxLength={200} {...field('location')} />
        <Field label="Host" maxLength={120} {...field('host')} />
        <Field label="What it is about" multiline maxLength={2000} {...field('description')} />
        <Note bad>{error}</Note>
        {ready && <Button label="Save event" onPress={save} busy={busy} />}
      </ScrollView>
    </Screen>
  );
}
