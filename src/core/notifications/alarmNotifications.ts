import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { Alarm } from '../../models/alarm.model';

const isExpoGo = Constants.executionEnvironment === 'storeClient' || Constants.appOwnership === 'expo';
let hasWarnedExpoGo = false;
let hasConfiguredHandler = false;

const warnExpoGo = () => {
  if (hasWarnedExpoGo) return;
  hasWarnedExpoGo = true;
  console.warn('Notifications are limited in Expo Go. Use a development build for full alarm notifications.');
};

const getNotificationsModule = async () => {
  if (isExpoGo) {
    warnExpoGo();
    return null;
  }

  const Notifications = await import('expo-notifications');

  if (!hasConfiguredHandler) {
    hasConfiguredHandler = true;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  }

  return Notifications;
};

const mapDayIndexToWeekday = (dayIdx: number) => {
  if (dayIdx === 6) return 1;
  return dayIdx + 2;
};

export const initializeNotifications = async () => {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return false;

  const permissions = await Notifications.getPermissionsAsync();
  if (permissions.status !== 'granted') {
    await Notifications.requestPermissionsAsync();
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('alarms', {
      name: 'Alarm Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      sound: 'default',
    });
  }

  return true;
};

export const cancelNotificationIds = async (ids: string[]) => {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
};

export const scheduleAlarmNotifications = async (alarm: Alarm) => {
  const Notifications = await getNotificationsModule();
  if (!Notifications || !alarm.enabled) return [];

  const content = {
    title: 'Alarm',
    body: alarm.label,
    sound: 'default' as const,
  };

  const ids: string[] = [];
  for (let dayIdx = 0; dayIdx < alarm.days.length; dayIdx += 1) {
    if (!alarm.days[dayIdx]) continue;

    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        weekday: mapDayIndexToWeekday(dayIdx),
        hour: alarm.period === 'AM' ? alarm.hour % 12 : (alarm.hour % 12) + 12,
        minute: alarm.minute,
        repeats: true,
      },
    });

    ids.push(id);
  }

  return ids;
};

export const scheduleSnoozeNotification = async (label: string, snoozeMinutes: number) => {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Snoozed Alarm',
      body: label,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(60, snoozeMinutes * 60),
      repeats: false,
    },
  });
};

export const scheduleTestNotification = async (seconds = 10) => {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Alarm Test',
      body: 'This is a test notification.',
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      repeats: false,
    },
  });

  return true;
};
