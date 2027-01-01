import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { C, SANS } from '../../theme';

const tab = (title: string, icon: keyof typeof Ionicons.glyphMap) => ({
  title,
  tabBarIcon: ({ color }: { color: unknown }) => <Ionicons name={icon} size={22} color={color as string} />,
});

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.primary, tabBarInactiveTintColor: C.mute, tabBarLabelStyle: { fontFamily: SANS['600'], lineHeight: 16 } }}>
      <Tabs.Screen name="calendar" options={tab('Calendar', 'calendar-outline')} />
      <Tabs.Screen name="albums" options={tab('Albums', 'images-outline')} />
      <Tabs.Screen name="find" options={tab('Find', 'search-outline')} />
      <Tabs.Screen name="family" options={tab('Family', 'people-outline')} />
    </Tabs>
  );
}
