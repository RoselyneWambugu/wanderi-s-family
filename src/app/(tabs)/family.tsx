import { router } from 'expo-router';
import { Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import { C } from '../../theme';
import { Button, Header, Note, PhoneOnlyNote, Round, Screen, useData } from '../../ui';

const edit = (id?: string) => router.push({ pathname: '/contact/edit', params: id ? { id } : {} });

export default function Family() {
  const { data: contacts, error } = useData(() => store.listContacts());
  return (
    <Screen>
      <Header title="The Wanderi clan" subtitle="Tap a name to edit" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <Note bad>{error}</Note>
        {contacts?.length === 0 && <Note>No one is listed yet.</Note>}
        {contacts?.map((c) => (
          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line }}>
            <Pressable accessibilityRole="button" onPress={() => edit(c.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 20 }}>{c.name[0]?.toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', fontSize: 16, color: C.ink }}>{c.name}</Text>
                <Text style={{ color: C.mute }}>{[c.relation, c.town].filter(Boolean).join(', ')}</Text>
              </View>
            </Pressable>
            {!!c.phone && <Round icon="call-outline" label={`Call ${c.name}`} onPress={() => Linking.openURL(`tel:${c.phone.replace(/\s/g, '')}`)} />}
            {!!c.email && <Round icon="mail-outline" label={`Email ${c.name}`} onPress={() => Linking.openURL(`mailto:${c.email}`)} />}
          </View>
        ))}
        <View style={{ marginTop: 16 }}>
          <Button label="Add a family member" onPress={() => edit()} />
          {Platform.OS !== 'web' && (
            <View style={{ marginTop: 10 }}>
              <Button quiet icon="people-outline" label="Add from phone contacts" onPress={() => router.push('/contact/import')} />
            </View>
          )}
        </View>
        <PhoneOnlyNote />
      </ScrollView>
    </Screen>
  );
}
