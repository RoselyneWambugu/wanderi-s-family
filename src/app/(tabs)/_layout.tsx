import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { C } from '../../theme';

const tab = (title: string, icon: keyof typeof Ionicons.glyphMap) => ({
  title,
  tabBarIcon: ({ color }: { color: unknown }) => <Ionicons name={icon} size={22} color={color as string} />,
});

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green, tabBarInactiveTintColor: C.mute }}>
      <Tabs.Screen name="calendar" options={tab('Calendar', 'calendar-outline')} />
      <Tabs.Screen name="albums" options={tab('Albums', 'images-outline')} />
      <Tabs.Screen name="find" options={tab('Find', 'search-outline')} />
      <Tabs.Screen name="family" options={tab('Family', 'people-outline')} />
    </Tabs>
  );
}
