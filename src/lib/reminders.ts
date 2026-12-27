// Import single files: the package's main entry registers for push messages as it loads,
// which throws inside Expo Go on Android. Reminders scheduled on the phone work there.
import { cancelAllScheduledNotificationsAsync } from 'expo-notifications/build/cancelAllScheduledNotificationsAsync';
import { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
import { requestPermissionsAsync } from 'expo-notifications/build/NotificationPermissions';
import { setNotificationHandler } from 'expo-notifications/build/NotificationsHandler';
import { SchedulableTriggerInputTypes } from 'expo-notifications/build/Notifications.types';
import { scheduleNotificationAsync } from 'expo-notifications/build/scheduleNotificationAsync';
import { setNotificationChannelAsync } from 'expo-notifications/build/setNotificationChannelAsync';
import { Platform } from 'react-native';
import type { FamilyEvent } from '../data/types';
import { planReminders } from './reminderPlan';

if (Platform.OS !== 'web') {
  setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

let queue: Promise<unknown> = Promise.resolve();

/** Replaces this phone's waiting reminders with ones for the current events. */
export function refreshReminders(events: FamilyEvent[]): Promise<void> {
  if (Platform.OS === 'web') return Promise.resolve();
  const run = queue.then(async () => {
    if (Platform.OS === 'android') {
      await setNotificationChannelAsync('events', { name: 'Family events', importance: AndroidImportance.HIGH });
    }
    if (!(await requestPermissionsAsync()).granted) return;
    await cancelAllScheduledNotificationsAsync();
    for (const { at, title, body } of planReminders(events, new Date())) {
      await scheduleNotificationAsync({
        content: { title, body },
        trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: 'events' },
      });
    }
  });
  queue = run.catch(() => {});
  return run;
}
