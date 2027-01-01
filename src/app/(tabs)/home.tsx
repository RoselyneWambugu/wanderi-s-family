import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Text } from '../../ui/Text';
import { store } from '../../data';
import { countdown, longDate, upcoming } from '../../lib/dates';
import { C, SERIF } from '../../theme';
import { Note, Screen, useData } from '../../ui';

/** Soft overlapping shapes in the family colours. */
function Shapes() {
  return (
    <View style={{ aspectRatio: 360 / 300 }}>
      <Svg width="100%" height="100%" viewBox="0 0 360 300">
        <Path d="M262 0H360V92C344 100 322 90 318 70C314 50 292 46 274 36C260 28 254 12 262 0Z" fill={C.gold} />
        <Path d="M0 66C20 70 36 92 30 118C26 136 12 142 0 140Z" fill={C.gold} />
        <Circle cx={272} cy={206} r={40} fill={C.tan} />
        <Path d="M98 62C120 30 170 28 220 34C282 42 312 84 306 140C300 200 262 240 194 238C128 236 92 206 90 162C89 138 100 128 94 108C90 94 88 76 98 62Z" fill={C.primary} />
        <Ellipse cx={78} cy={188} rx={40} ry={35} fill={C.dark} />
        <Ellipse cx={128} cy={268} rx={14} ry={11} fill={C.tan} opacity={0.55} />
        <Ellipse cx={152} cy={284} rx={9} ry={7} fill={C.tan} opacity={0.55} />
        <Ellipse cx={177} cy={274} rx={12} ry={8} fill={C.tan} opacity={0.55} />
      </Svg>
      <View style={{ position: 'absolute', left: '29%', right: '18%', top: '25%', height: '40%', alignItems: 'center', justifyContent: 'center' }}>
        <Text accessibilityRole="header" style={{ fontFamily: SERIF, fontSize: 36, lineHeight: 40, color: C.cream, textAlign: 'center' }}>
          Wanderi{'\n'}family
        </Text>
      </View>
    </View>
  );
}

const LINKS = [
  { href: '/calendar', label: 'Calendar', detail: 'Family events and reminders', icon: 'calendar-outline', fill: C.gold, ink: C.dark },
  { href: '/albums', label: 'Albums', detail: 'Photos of all of us', icon: 'images-outline', fill: C.tan, ink: C.dark },
  { href: '/family', label: 'Family', detail: 'Names and phone numbers', icon: 'people-outline', fill: C.dark, ink: C.cream },
] as const;

export default function Home() {
  const { data: events, error } = useData(() => store.listEvents());
  const now = new Date();
  const next = events && upcoming(events, now)[0];

  return (
    <Screen border={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Shapes />
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <Note bad>{error}</Note>
          {next && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/event/[id]', params: { id: next.event.id } })}
              style={{ backgroundColor: C.cream, borderRadius: 24, borderBottomRightRadius: 56, padding: 18 }}
            >
              <Text style={{ color: C.primary, fontWeight: '700' }}>{countdown(next.when, now)}</Text>
              <Text style={{ fontFamily: SERIF, fontSize: 24, color: C.ink }}>{next.event.title}</Text>
              <Text style={{ color: C.mute, marginTop: 2 }}>{longDate(next.when)}</Text>
            </Pressable>
          )}
          {LINKS.map((l) => (
            <Pressable key={l.href} accessibilityRole="button" accessibilityLabel={`Open ${l.label}`} onPress={() => router.navigate(l.href)} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, borderTopLeftRadius: 16, backgroundColor: l.fill, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={l.icon} size={26} color={l.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', fontSize: 17, color: C.ink }}>{l.label}</Text>
                <Text style={{ color: C.mute }}>{l.detail}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.mute} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
