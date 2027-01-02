import { Alert, Platform } from 'react-native';

/** Asks before deleting, so a stray tap removes nothing. */
export function confirmDelete(question: string, detail: string, remove: () => void) {
  if (Platform.OS === 'web') return void (window.confirm(question) && remove());
  Alert.alert(question, detail, [{ text: 'Keep', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: remove }]);
}
