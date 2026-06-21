import { Alert, Platform } from 'react-native';

/**
 * Cross-platform confirm dialog. Native uses Alert (with a destructive button);
 * web uses window.confirm (RN-web's Alert doesn't support button callbacks well).
 * Resolves true if the user confirms.
 */
export function confirmAsync(
  title: string,
  message: string,
  confirmLabel = 'Confirm',
  destructive = false,
): Promise<boolean> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !window.confirm) return Promise.resolve(true);
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      {
        text: confirmLabel,
        style: destructive ? 'destructive' : 'default',
        onPress: () => resolve(true),
      },
    ]);
  });
}
