import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { type ReactNode, useCallback, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { store } from '../data';
import { C, GRADIENT } from '../theme';

/** Loads again every time the screen comes into view. */
export function useData<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    try {
      setData(await load());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, deps);
  useFocusEffect(useCallback(() => void reload(), [reload]));
  return { data, error, reload };
}

/** The border of a kanga, in the family colours. */
export function Border() {
  return (
    <View style={s.border} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: 40 }, (_, i) => (
        <View key={i} style={s.diamond} />
      ))}
    </View>
  );
}

export function Screen({ children, border = true }: { children: ReactNode; border?: boolean }) {
  const { top } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
      {border && <Border />}
      {children}
    </KeyboardAvoidingView>
  );
}

export function Header({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: boolean; right?: ReactNode }) {
  return (
    <View style={s.header}>
      {back && <Round icon="chevron-back" label="Back" onPress={goBack} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={s.title}>{title}</Text>
          {!!subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
        </View>
        {right}
      </View>
    </View>
  );
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/calendar'));

export function Round({ icon, label, onPress, filled }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; filled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[s.round, filled && { backgroundColor: C.green }]}>
      <Ionicons name={icon} size={22} color={filled ? '#fff' : C.ink} />
    </Pressable>
  );
}

export function Button({ label, onPress, quiet, icon, busy }: { label: string; onPress: () => void; quiet?: boolean; icon?: keyof typeof Ionicons.glyphMap; busy?: boolean }) {
  const colour = quiet ? C.ink : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [s.button, quiet ? s.quiet : s.solid, (pressed || busy) && { opacity: 0.7 }]}
    >
      {busy ? <ActivityIndicator color={colour} /> : icon && <Ionicons name={icon} size={20} color={colour} />}
      <Text style={{ color: colour, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontWeight: '600', color: C.ink, marginBottom: 5 }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={C.mute}
        {...props}
        style={[s.input, props.multiline && { minHeight: 100, textAlignVertical: 'top', paddingTop: 12 }]}
      />
    </View>
  );
}

export function Note({ children, bad }: { children: ReactNode; bad?: boolean }) {
  if (!children) return null;
  return <Text accessibilityLiveRegion="polite" style={[s.note, bad && { color: C.danger }]}>{children}</Text>;
}

export const PhoneOnlyNote = () =>
  store.shared ? null : <Note>Saved on this phone only. The family cannot see it until the shared database is connected.</Note>;

const s = StyleSheet.create({
  border: { height: 16, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', gap: 12, paddingLeft: 6 },
  diamond: { width: 7, height: 7, backgroundColor: C.lime, transform: [{ rotate: '45deg' }] },
  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12, gap: 8 },
  title: { fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: C.mute, marginTop: 2 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  button: { minHeight: 50, borderRadius: 14, paddingHorizontal: 18, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  solid: { backgroundColor: GRADIENT[1], experimental_backgroundImage: `linear-gradient(90deg, ${GRADIENT[0]}, ${GRADIENT[1]})` },
  quiet: { backgroundColor: C.card, borderWidth: 2, borderColor: C.line },
  input: { minHeight: 50, borderWidth: 1, borderColor: C.line, borderRadius: 14, backgroundColor: C.card, paddingHorizontal: 14, fontSize: 16, color: C.ink },
  note: { color: C.mute, fontSize: 14, lineHeight: 20, paddingVertical: 8 },
});
