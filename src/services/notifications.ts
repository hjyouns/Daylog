import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import * as Device from 'expo-device';

/** Android Expo Go throws on import of expo-notifications (push removed since SDK 53). */
const notificationsUnavailable = isRunningInExpoGo() && Platform.OS === 'android';

type NotificationsModule = typeof import('expo-notifications');

const Notifications: NotificationsModule | null = notificationsUnavailable
  ? null
  : (require('expo-notifications') as NotificationsModule);

if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export function canScheduleNotifications(): boolean {
  return Notifications !== null;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!Notifications) return false;

  if (!Device.isDevice && Platform.OS === 'ios') {
    return false;
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return (
    requested.granted ||
    requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function scheduleTodoReminder(
  title: string,
  dueAt: Date,
): Promise<string | null> {
  if (!Notifications) return null;

  const allowed = await ensureNotificationPermission();
  if (!allowed) return null;

  if (dueAt.getTime() <= Date.now()) {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('todos', {
      name: '할 일 알림',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: '아직 끝나지 않은 할 일이 있어요',
      body: title,
      sound: true,
      ...(Platform.OS === 'android' ? { channelId: 'todos' } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: dueAt,
    },
  });
}

export async function cancelTodoReminder(notificationId: string | null): Promise<void> {
  if (!Notifications || !notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // already fired or missing
  }
}
