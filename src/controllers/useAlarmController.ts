import { useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelNotificationIds, scheduleAlarmNotifications, scheduleSnoozeNotification } from '../core/notifications/alarmNotifications';
import { Alarm } from '../models/alarm.model';
import { alarmsSeed } from '../models/mock-data';

const ALARMS_STORAGE_KEY = '@alarm_app/alarms';

const formatTime = (hour: number, minute: number, period: 'AM' | 'PM') => `${hour}:${`${minute}`.padStart(2, '0')} ${period}`;

const getNextAlarmDelta = (alarms: Alarm[]) => {
  const now = new Date();
  let bestDiffMs = Number.POSITIVE_INFINITY;
  let bestAlarm: Alarm | null = null;

  for (const alarm of alarms) {
    if (!alarm.enabled) continue;

    const hour24 = alarm.period === 'AM' ? alarm.hour % 12 : (alarm.hour % 12) + 12;

    for (let dayOffset = 0; dayOffset < 8; dayOffset += 1) {
      const candidate = new Date(now);
      candidate.setDate(now.getDate() + dayOffset);
      const weekdayIdx = (candidate.getDay() + 6) % 7;
      if (!alarm.days[weekdayIdx]) continue;

      candidate.setHours(hour24, alarm.minute, 0, 0);
      const diff = candidate.getTime() - now.getTime();
      if (diff > 0 && diff < bestDiffMs) {
        bestDiffMs = diff;
        bestAlarm = alarm;
      }
      break;
    }
  }

  return { bestDiffMs, bestAlarm };
};

export const useAlarmController = () => {
  const [alarms, setAlarms] = useState<Alarm[]>(alarmsSeed);
  const [hydrated, setHydrated] = useState(false);
  const notificationMap = useRef<Record<string, string[]>>({});
  const hasInitialReschedule = useRef(false);

  const reschedule = async (alarm: Alarm) => {
    try {
      const existing = notificationMap.current[alarm.id] ?? [];
      if (existing.length) {
        await cancelNotificationIds(existing);
        notificationMap.current[alarm.id] = [];
      }

      if (!alarm.enabled) return;
      const newIds = await scheduleAlarmNotifications(alarm);
      notificationMap.current[alarm.id] = newIds;
    } catch {
      // In Expo Go or permission-denied states, keep UI/state functional.
    }
  };

  useEffect(() => {
    const restore = async () => {
      try {
        const saved = await AsyncStorage.getItem(ALARMS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Alarm[];
          if (Array.isArray(parsed)) {
            setAlarms(parsed);
          }
        }
      } catch {
        // fallback to default empty state
      } finally {
        setHydrated(true);
      }
    };

    void restore();
  }, []);

  useEffect(() => {
    if (!hydrated || hasInitialReschedule.current) return;
    hasInitialReschedule.current = true;
    alarms.forEach((item) => {
      if (item.enabled) {
        void reschedule(item);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, alarms]);

  useEffect(() => {
    if (!hydrated) return;
    void AsyncStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(alarms));
  }, [alarms, hydrated]);

  const toggleAlarm = async (id: string) => {
    let nextAlarm: Alarm | null = null;
    setAlarms((prev) =>
      prev.map((alarm) => {
        if (alarm.id !== id) return alarm;
        nextAlarm = { ...alarm, enabled: !alarm.enabled };
        return nextAlarm;
      })
    );

    if (nextAlarm) await reschedule(nextAlarm);
  };

  const addAlarm = async (payload: Omit<Alarm, 'id'>) => {
    const newAlarm: Alarm = { ...payload, id: `${Date.now()}` };
    setAlarms((prev) => [newAlarm, ...prev]);
    await reschedule(newAlarm);
    return newAlarm;
  };

  const updateAlarm = async (id: string, payload: Omit<Alarm, 'id'>) => {
    const updated: Alarm = { ...payload, id };
    setAlarms((prev) => prev.map((alarm) => (alarm.id === id ? updated : alarm)));
    await reschedule(updated);
    return updated;
  };

  const deleteAlarm = async (id: string) => {
    setAlarms((prev) => prev.filter((alarm) => alarm.id !== id));
    const existing = notificationMap.current[id] ?? [];
    if (existing.length) {
      try {
        await cancelNotificationIds(existing);
      } catch {
        // best-effort cancellation
      }
    }
    delete notificationMap.current[id];
  };

  const scheduleSnooze = async (label: string, snoozeMinutes: number) => {
    try {
      await scheduleSnoozeNotification(label, snoozeMinutes);
    } catch {
      // best-effort in limited runtimes
    }
  };

  const nextAlarmText = useMemo(() => {
    const { bestAlarm } = getNextAlarmDelta(alarms);
    if (!bestAlarm) return 'No active alarms';
    return `Next alarm ${formatTime(bestAlarm.hour, bestAlarm.minute, bestAlarm.period)}`;
  }, [alarms]);

  const nextAlarmSubText = useMemo(() => {
    const { bestDiffMs, bestAlarm } = getNextAlarmDelta(alarms);
    if (!bestAlarm || !Number.isFinite(bestDiffMs)) return 'Turn on an alarm to see schedule';
    const totalMinutes = Math.floor(bestDiffMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m remaining · ${bestAlarm.label}`;
  }, [alarms]);

  return {
    alarms,
    nextAlarmText,
    nextAlarmSubText,
    toggleAlarm,
    addAlarm,
    updateAlarm,
    deleteAlarm,
    scheduleSnooze,
  };
};

