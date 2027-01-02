import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import { clock, daysUntil, longDate, nextDate } from '../../lib/dates';
import { C, SERIF } from '../../theme';
import { Border, Button, goBack, Note, Round, Screen, useData } from '../../ui';
import { confirmDelete } from '../../ui/confirm';
import { refreshReminders } from '../../lib/reminders';

function Fact({ icon, title, detail, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; detail?: string; onPress?: () => void }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={{ flexDirection: 'row', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line }}>
      <Ionicons name={icon} size={22} color={C.primary} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', fontSize: 16, color: C.ink }}>{title}</Text>
        {!!detail && <Text style={{ color: onPress ? C.primary : C.mute }}>{detail}</Text>}
      </View>
    </Pressable>
  );
}

export default function EventDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: events, error } = useData(() => store.listEvents());
  const event = events?.find((e) => e.id === id);
  const when = event && (nextDate(event, new Date()) ?? new Date(event.startsAt));
  const days = when ? daysUntil(when, new Date()) : -1;
  const [problem, setProblem] = useState('');
  const remove = async () => {
    try {
      await store.removeEvent(id);
      store.listEvents().then(refreshReminders).catch(() => {});
      goBack();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Screen border={false}>
      <ScrollView>
        {event?.image && <Image source={event.image} style={{ height: 250 }} contentFit="cover" accessibilityLabel={`Picture for ${event.title}`} />}
        <Border />
        <View style={{ padding: 20, gap: 4 }}>
          <Round icon="chevron-back" label="Back" onPress={goBack} />
          <Note bad>{error}</Note>
          {events && !event && <Note>This event could not be found.</Note>}
          {event && when && (
            <>
              <Text style={{ fontFamily: SERIF, fontSize: 30, color: C.ink }}>{event.title}</Text>
              {days >= 0 && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.primary, borderRadius: 18, padding: 16, marginVertical: 8 }}>
                  <Text style={{ fontFamily: SERIF, fontSize: days > 1 ? 44 : 30, color: C.gold }}>{days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : days}</Text>
                  {days > 1 && <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>days to go</Text>}
                </View>
              )}
              <Fact icon="time-outline" title={longDate(when)} detail={`${clock(when)}${event.yearly ? ', repeats every year' : ''}`} />
              {!!event.location && (
                <Fact
                  icon="location-outline"
                  title={event.location}
                  detail="Open in Maps"
                  onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`)}
                />
              )}
              {!!event.host && <Fact icon="person-outline" title={`Hosted by ${event.host}`} />}
              <Text style={{ fontSize: 16, lineHeight: 25, color: C.ink, marginVertical: 12 }}>{event.description}</Text>
              <View style={{ backgroundColor: C.pale, borderRadius: 14, padding: 14, marginBottom: 12 }}>
                <Text style={{ fontWeight: '600', color: C.ink }}>Reminders come 1 week before, 1 day before and that morning.</Text>
              </View>
              <Button quiet label="Edit event" onPress={() => router.push({ pathname: '/event/edit', params: { id } })} />
              <View style={{ marginTop: 10 }}>
                <Button quiet icon="trash-outline" label="Delete event" onPress={() => confirmDelete(`Delete ${event.title}?`, event.yearly ? 'It will be removed for everyone, for every year.' : 'It will be removed for everyone.', remove)} />
              </View>
              <Note bad>{problem}</Note>
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
