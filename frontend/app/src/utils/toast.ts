import { Alert, Platform, ToastAndroid } from 'react-native';

export interface ToastOptions {
  duration?: 'short' | 'long';
  title?: string;
}

export function showToast(message: string, options: ToastOptions = {}) {
  if (!message) return;

  const { duration = 'short', title = '提示' } = options;

  if (Platform.OS === 'android') {
    ToastAndroid.show(
      message,
      duration === 'long' ? ToastAndroid.LONG : ToastAndroid.SHORT,
    );
    return;
  }

  // iOS 没有 ToastAndroid：降级为 Alert，避免崩溃
  Alert.alert(title, message);
}

