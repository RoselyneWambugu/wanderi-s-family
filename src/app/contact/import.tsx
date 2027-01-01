import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import { notListed, type PhonePerson } from '../../lib/phone';
import { C } from '../../theme';
import { Button, Field, goBack, Header, Note, Screen } from '../../ui';

/** The phone's contacts that are not on the family list yet. */
async function load(): Promise<PhonePerson[]> {
  // Loaded here only, so the rest of the app never asks for contacts.
  const contacts: typeof import('expo-contacts/legacy') = require('expo-contacts/legacy');
  const permission = await contacts.requestPermissionsAsync();
  if (!permission.granted) throw new Error('Allow contacts for this app in your phone settings, then try again.');
  const { data } = await contacts.getContactsAsync({ fields: [contacts.Fields.Name, contacts.Fields.PhoneNumbers] });
  const found = data.map((c) => ({ name: c.name ?? '', phone: c.phoneNumbers?.[0]?.number ?? '' }));
  return notListed(found, await store.listContacts());
}

export default function ImportContacts() {
  const [people, setPeople] = useState<PhonePerson[]>();
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    load().then(setPeople).catch((e) => setMessage(e instanceof Error ? e.message : String(e)));
  }, []);

  const toggle = (key: string) =>
    setChosen((old) => {
      const next = new Set(old);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  const add = async () => {
    const picked = (people ?? []).filter((p) => chosen.has(p.key));
    if (!picked.length) return setMessage('Tap the family members to add.');
    setBusy(true);
    let done = 0;
    try {
      for (const p of picked) {
        await store.saveContact({ name: p.name, phone: p.phone, relation: '', email: '', town: '' });
        done++;
      }
      goBack();
    } catch (e) {
      // Take the saved ones off the list so trying again does not add them twice.
      const saved = new Set(picked.slice(0, done).map((p) => p.key));
      setPeople((old) => old?.filter((p) => !saved.has(p.key)));
      setChosen((old) => new Set([...old].filter((k) => !saved.has(k))));
      setMessage(`Added ${done} of ${picked.length}. ${e instanceof Error ? e.message : e}`);
      setBusy(false);
    }
  };

  const wanted = search.trim().toLowerCase();
  const shown = (people ?? []).filter((p) => p.name.toLowerCase().includes(wanted));
  return (
    <Screen>
      <Header back title="From your phone" subtitle="Only the people you choose are shared with the family" />
      <View style={{ paddingHorizontal: 20 }}>
        <Field label="Search your contacts" value={search} onChangeText={setSearch} autoCorrect={false} />
        <Note bad={!!message}>{message || (!people ? 'Reading your contacts' : !people.length ? 'Everyone with a number is already listed.' : '')}</Note>
      </View>
      <FlatList
        data={shown}
        extraData={chosen}
        keyExtractor={(p) => p.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20 }}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: chosen.has(item.key) }}
            onPress={() => toggle(item.key)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line }}
          >
            <Ionicons name={chosen.has(item.key) ? 'checkbox' : 'square-outline'} size={26} color={C.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', fontSize: 16, color: C.ink }}>{item.name}</Text>
              <Text style={{ color: C.mute }}>{item.phone}</Text>
            </View>
          </Pressable>
        )}
      />
      <View style={{ padding: 20 }}>
        <Button label={chosen.size ? `Add ${chosen.size} to the family` : 'Add to the family'} onPress={add} busy={busy} />
      </View>
    </Screen>
  );
}
