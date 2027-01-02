import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import type { FamilyEvent } from '../../data/types';
import { clock, countdown, inYear, longDate, MONTHS, monthCells, upcoming } from '../../lib/dates';
import { C, SERIF } from '../../theme';
import { Border, Button, Header, Note, PhoneOnlyNote, Round, Screen, useData } from '../../ui';

const open = (event: FamilyEvent) => router.push({ pathname: '/event/[id]', params: { id: event.id } });

export default function Calendar() {
  const { data, error } = useData(() => store.listEvents());
  const events = data ?? [];
  const now = new Date();
  const [shown, setShown] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [dayEvents, setDayEvents] = useState<{ day: number; list: FamilyEvent[] }>(); // a day with several
  const move = (by: number) => {
    setDayEvents(undefined);
    const d = new Date(shown.year, shown.month + by, 1);
    setShown({ year: d.getFullYear(), month: d.getMonth() });
  };
  const onDay = (day: number) =>
    events.filter((e) => {
      const when = inYear(e, shown.year);
      return when?.getMonth() === shown.month && when.getDate() === day;
    });
  const [next, ...later] = upcoming(events, now);
  const isToday = (day: number) => day === now.getDate() && shown.month === now.getMonth() && shown.year === now.getFullYear();

  return (
    <Screen>
      <Header title="Wanderi family" right={<Round filled icon="add" label="Add an event" onPress={() => router.push('/event/edit')} />} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <Note bad>{error}</Note>
        <View style={s.month}>
          <View style={s.monthBar}>
            <Round icon="chevron-back" label="Previous month" onPress={() => move(-1)} />
            <Text style={[s.heading, { color: C.cream, fontSize: 24 }]}>{MONTHS[shown.month]} {shown.year}</Text>
            <Round icon="chevron-forward" label="Next month" onPress={() => move(1)} />
          </View>
          <View style={s.grid}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <Text key={d} style={s.weekday}>{d}</Text>
            ))}
            {monthCells(shown.year, shown.month).map((day, i) => {
              const found = day ? onDay(day) : [];
              return (
                <View key={i} style={s.cell}>
                  {day && (
                    <Pressable
                      disabled={!found.length}
                      accessibilityLabel={found.length ? `${day}, ${found.map((e) => e.title).join(', ')}` : String(day)}
                      onPress={() => (found.length > 1 ? setDayEvents({ day, list: found }) : open(found[0]))}
                      style={[s.day, found.length > 0 && { backgroundColor: C.gold }, isToday(day) && s.today]}
                    >
                      <Text style={{ color: found.length ? C.dark : C.cream, fontWeight: found.length ? '800' : '400' }}>{day}</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {dayEvents && (
          <View style={{ marginTop: 16 }}>
            <Text style={s.heading}>Events on {dayEvents.day} {MONTHS[shown.month]}</Text>
            {dayEvents.list.map((event) => (
              <Pressable key={event.id} accessibilityRole="button" onPress={() => open(event)} style={s.row}>
                <Ionicons name="calendar-outline" size={22} color={C.primary} />
                <Text style={{ flex: 1, fontWeight: '700', fontSize: 16, color: C.ink }}>{event.title}</Text>
                <Ionicons name="chevron-forward" size={20} color={C.mute} />
              </Pressable>
            ))}
          </View>
        )}

        <Text accessibilityRole="header" style={[s.heading, { marginTop: 20 }]}>Upcoming events</Text>
        {next ? (
          <Pressable accessibilityRole="button" onPress={() => open(next.event)} style={s.next}>
            {next.event.image && <Image source={next.event.image} style={{ height: 140 }} contentFit="cover" />}
            <Border />
            <View style={{ padding: 14 }}>
              <Text style={{ color: C.primary, fontWeight: '700' }}>{countdown(next.when, now)}</Text>
              <Text style={s.heading}>{next.event.title}</Text>
              <Text style={s.mute}>{longDate(next.when)}, {clock(next.when)}</Text>
              {!!next.event.location && <Text style={s.mute}>{next.event.location}</Text>}
            </View>
          </Pressable>
        ) : !data && !error ? (
          <Note>Loading events</Note>
        ) : (
          <View style={s.empty}>
            <Ionicons name="calendar-outline" size={32} color={C.primary} />
            <Text style={{ fontWeight: '700', color: C.ink }}>No upcoming events yet</Text>
            <Text style={[s.mute, { textAlign: 'center' }]}>Add a birthday, wedding or get-together.</Text>
            <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
              <Button label="Add an event" onPress={() => router.push('/event/edit')} />
            </View>
          </View>
        )}

        {later.map(({ event, when }) => (
          <Pressable key={event.id} accessibilityRole="button" onPress={() => open(event)} style={s.row}>
            <View style={s.tile}>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 20 }}>{when.getDate()}</Text>
              <Text style={{ color: '#fff', fontSize: 12 }}>{MONTHS[when.getMonth()].slice(0, 3)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', fontSize: 16, color: C.ink }}>{event.title}</Text>
              <Text style={s.mute}>{event.location}</Text>
              <Text style={{ color: C.primary, fontWeight: '700', marginTop: 2 }}>{countdown(when, now)}</Text>
            </View>
          </Pressable>
        ))}
        <PhoneOnlyNote />
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  month: { backgroundColor: C.primary, borderRadius: 24, borderBottomRightRadius: 56, padding: 10, paddingBottom: 16 },
  monthBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontFamily: SERIF, fontSize: 20, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.28%', textAlign: 'center', fontSize: 12, fontWeight: '700', color: C.gold, marginVertical: 8 },
  cell: { width: '14.28%', alignItems: 'center', height: 38, justifyContent: 'center' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: C.cream },
  next: { marginTop: 10, borderRadius: 20, overflow: 'hidden', backgroundColor: C.card, boxShadow: '0 6px 18px rgba(57,32,30,0.14)' },
  empty: { marginTop: 10, borderRadius: 20, backgroundColor: C.cream, padding: 18, alignItems: 'center', gap: 4 },
  mute: { color: C.mute, fontSize: 14, marginTop: 2 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line },
  tile: { width: 52, height: 56, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
});
