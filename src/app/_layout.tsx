import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { store } from '../data';
import { refreshReminders } from '../lib/reminders';

export default function Layout() {
  useEffect(() => {
    // Keep reminders up to date with events other people add.
    const sync = () => store.listEvents().then(refreshReminders).catch(() => {});
    sync();
    const listener = AppState.addEventListener('change', (state) => state === 'active' && sync());
    return () => listener.remove();
  }, []);
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
