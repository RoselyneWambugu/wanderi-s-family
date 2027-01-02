import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { store } from '../../data';
import { phoneProblem } from '../../lib/phone';
import { Button, Field, goBack, Header, Note, Screen } from '../../ui';
import { confirmDelete } from '../../ui/confirm';

export default function EditContact() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [c, setC] = useState({ name: '', relation: '', phone: '', email: '', town: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(!id);

  useEffect(() => {
    if (!id) return;
    store
      .listContacts()
      .then((all) => {
        const found = all.find((x) => x.id === id);
        if (!found) return setError('This person could not be found.');
        const { id: _, ...rest } = found;
        setC(rest);
        setReady(true);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const field = (key: keyof typeof c) => ({ value: c[key], onChangeText: (v: string) => setC((old) => ({ ...old, [key]: v })) });
  const save = async () => {
    if (!c.name.trim()) return setError('Enter a name.');
    setBusy(true);
    try {
      const problem = phoneProblem(c.phone, id, await store.listContacts());
      if (problem) {
        setError(problem);
        return setBusy(false);
      }
      await store.saveContact({ ...c, id, name: c.name.trim() });
      goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const remove = async () => {
    try {
      await store.removeContact(id!);
      goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Screen>
      <Header back title={id ? 'Edit details' : 'New family member'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Field label="Name" maxLength={120} {...field('name')} />
        <Field label="Phone" keyboardType="phone-pad" {...field('phone')} />
        <Note bad>{error}</Note>
        {ready && <Button label="Save" onPress={save} busy={busy} />}
        {ready && !!id && (
          <View style={{ marginTop: 10 }}>
            <Button quiet icon="trash-outline" label="Delete this person" onPress={() => confirmDelete(`Delete ${c.name}?`, 'They will be removed from the family list for everyone.', remove)} />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
