import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import { store } from '../data';
import { refreshReminders } from '../lib/reminders';
import { C } from '../theme';

export default function Layout() {
  const [fontsLoaded, fontError] = useFonts({ Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, Barlow_700Bold, DMSerifDisplay_400Regular });
  // Never wait long: on a weak connection the app opens with the phone's own font.
  const [waitedEnough, setWaitedEnough] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaitedEnough(true), 4000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    // Keep reminders up to date with events other people add.
    const sync = () => store.listEvents().then(refreshReminders).catch(() => {});
    sync();
    const listener = AppState.addEventListener('change', (state) => state === 'active' && sync());
    return () => listener.remove();
  }, []);
  if (!fontsLoaded && !fontError && !waitedEnough) {
    return (
      <View style={{ flex: 1, backgroundColor: C.dark, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={C.gold} />
      </View>
    );
  }
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
