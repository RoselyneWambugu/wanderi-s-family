import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '../ui/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, SERIF } from '../theme';

const SEEN = 'wanderi.welcomed';

export default function Welcome() {
  const [seen, setSeen] = useState<boolean>();
  const { bottom } = useSafeAreaInsets();
  useEffect(() => void AsyncStorage.getItem(SEEN).then((v) => setSeen(v === 'yes')), []);
  if (seen === undefined) return <View style={{ flex: 1, backgroundColor: C.dark }} />;
  if (seen) return <Redirect href="/calendar" />;

  const start = async () => {
    await AsyncStorage.setItem(SEEN, 'yes');
    router.replace('/calendar');
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.dark, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <StatusBar style="light" />
      <View style={{ position: 'absolute', width: 700, height: 700, borderRadius: 350, backgroundColor: C.primary, bottom: -520, right: -330 }} />
      <View style={{ position: 'absolute', width: 500, height: 500, borderRadius: 250, backgroundColor: C.tan, bottom: -380, left: -220 }} />
      <Ionicons name="people" size={96} color={C.cream} />
      <Text style={{ fontFamily: SERIF, color: C.cream, fontSize: 40, marginTop: 12, textAlign: 'center' }}>Wanderi family</Text>
      <Text style={{ color: C.cream, fontSize: 17, marginTop: 4 }}>Our events, photos and people</Text>
      <Pressable
        accessibilityRole="button"
        onPress={start}
        style={{ position: 'absolute', left: 32, right: 32, bottom: bottom + 32, minHeight: 52, borderRadius: 14, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: C.dark, fontWeight: '700', fontSize: 16 }}>Get started</Text>
      </Pressable>
    </View>
  );
}
