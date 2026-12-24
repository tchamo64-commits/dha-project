import { Alert, Platform } from 'react-native';

/**
 * Cross-platform dialogs.
 *
 * `Alert.alert` is a no-op on react-native-web, so the web build (used for the
 * browser preview) falls back to the native dialogs. iOS/Android keep the
 * platform-native alerts.
 */

export function confirmAction(options: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}): void {
  const { title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive, onConfirm } = options;

  if (Platform.OS === 'web') {
    const accepted =
      typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm(`${title}\n\n${message}`)
        : true;
    if (accepted) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}

export function notify(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(message ? `${title}\n\n${message}` : title);
    }
    return;
  }
  Alert.alert(title, message);
}
