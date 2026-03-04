import React, { useEffect, useMemo, useRef, useState } from 'react';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { Animated, Pressable, Text, View } from 'react-native';
import { playTouchSound } from '../core/audio/soundManager';
import { scheduleTestNotification } from '../core/notifications/alarmNotifications';
import { useAlarmController } from '../controllers/useAlarmController';
import { useAppController } from '../controllers/useAppController';
import { Alarm } from '../models/alarm.model';
import { AppScreen } from '../models/app.model';
import { BottomTabBar } from './components/BottomTabBar';
import { AddAlarmScreen } from './screens/AddAlarmScreen';
import { AlarmScreen } from './screens/AlarmScreen';
import { ClockScreen } from './screens/ClockScreen';
import { RingingScreen } from './screens/RingingScreen';
import { StopwatchScreen } from './screens/StopwatchScreen';
import { TimerScreen } from './screens/TimerScreen';

type SaveAlarmPayload = Omit<Alarm, 'id'>;

const mapToTab = (screen: AppScreen): AppScreen => {
  if (screen === 'add' || screen === 'ringing') return 'alarm';
  return screen;
};

export const AppView = () => {
  const { activeScreen, setActiveScreen } = useAppController();
  const alarm = useAlarmController();

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null);
  const [ringingAlarmId, setRingingAlarmId] = useState<string | null>(null);
  const [snoozeLeft, setSnoozeLeft] = useState(0);
  const [quickActionAlarmId, setQuickActionAlarmId] = useState<string | null>(null);

  const quickSheetRef = useRef<BottomSheet>(null);
  const lastTriggeredKeyRef = useRef<string>('');
  const screenFade = useRef(new Animated.Value(1)).current;
  const screenScale = useRef(new Animated.Value(1)).current;

  const editingAlarm = useMemo(() => alarm.alarms.find((item) => item.id === editingAlarmId) ?? null, [alarm.alarms, editingAlarmId]);
  const ringingAlarm = useMemo(() => alarm.alarms.find((item) => item.id === ringingAlarmId) ?? alarm.alarms[0] ?? null, [alarm.alarms, ringingAlarmId]);
  const navigateToScreen = (screen: AppScreen) => {
    void playTouchSound();
    setActiveScreen(screen);
  };

  const openRinging = (alarmId?: string) => {
    const selected = alarmId ? alarm.alarms.find((item) => item.id === alarmId) : alarm.alarms.find((item) => item.enabled) ?? alarm.alarms[0];
    if (!selected) return;
    setRingingAlarmId(selected.id);
    setSnoozeLeft(selected.snoozeLimit);
    setActiveScreen('ringing');
  };

  const onAlarmPress = (id: string) => {
    void playTouchSound();
    setEditingAlarmId(id);
    setActiveScreen('add');
  };

  const onAlarmLongPress = (id: string) => {
    void playTouchSound();
    setQuickActionAlarmId(id);
    quickSheetRef.current?.snapToIndex(0);
  };

  const closeQuickSheet = () => {
    quickSheetRef.current?.close();
  };

  const onSaveAlarm = async (payload: SaveAlarmPayload) => {
    try {
      void playTouchSound();
      if (editingAlarmId) {
        await alarm.updateAlarm(editingAlarmId, payload);
        setEditingAlarmId(null);
        setActiveScreen('alarm');
        return;
      }

      await alarm.addAlarm(payload);
      setEditingAlarmId(null);
      setActiveScreen('alarm');
    } catch {
      // Keep UI responsive if local schedule call fails.
    }
  };

  const onSnooze = async () => {
    if (!ringingAlarm || snoozeLeft <= 0) return;
    void playTouchSound();
    await alarm.scheduleSnooze(ringingAlarm.label, ringingAlarm.snoozeMinutes);
    setSnoozeLeft((prev) => Math.max(0, prev - 1));
    setActiveScreen('alarm');
  };

  const testNotification = async () => {
    await scheduleTestNotification(10);
  };

  useEffect(() => {
    screenFade.setValue(0);
    screenScale.setValue(0.985);
    Animated.parallel([
      Animated.timing(screenFade, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.timing(screenScale, { toValue: 1, duration: 280, useNativeDriver: true }),
    ]).start();
  }, [activeScreen, screenFade, screenScale]);

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      const dayIdx = (now.getDay() + 6) % 7;
      const hour24 = now.getHours();
      const minute = now.getMinutes();
      const stamp = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-${hour24}:${minute}`;

      const matched = alarm.alarms.find((item) => {
        if (!item.enabled || !item.days[dayIdx]) return false;
        const alarmHour24 = item.period === 'AM' ? item.hour % 12 : (item.hour % 12) + 12;
        return alarmHour24 === hour24 && item.minute === minute;
      });

      if (!matched) return;

      const triggerKey = `${stamp}-${matched.id}`;
      if (lastTriggeredKeyRef.current === triggerKey) return;
      lastTriggeredKeyRef.current = triggerKey;
      openRinging(matched.id);
    }, 1000);

    return () => clearInterval(id);
  }, [alarm.alarms]);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'alarm':
        return (
          <AlarmScreen
            onChangeScreen={navigateToScreen}
            alarms={alarm.alarms}
            nextAlarmText={alarm.nextAlarmText}
            nextAlarmSubText={alarm.nextAlarmSubText}
            toggleAlarm={alarm.toggleAlarm}
            onAlarmPress={onAlarmPress}
            onAlarmLongPress={onAlarmLongPress}
            onToggleTheme={() => {
              void playTouchSound();
              setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
            }}
            onTestRinging={() => openRinging()}
            onTestNotification={() => { void testNotification(); }}
            theme={theme}
          />
        );
      case 'clock':
        return <ClockScreen onChangeScreen={navigateToScreen} theme={theme} />;
      case 'timer':
        return <TimerScreen onChangeScreen={navigateToScreen} theme={theme} />;
      case 'stopwatch':
        return <StopwatchScreen onChangeScreen={navigateToScreen} theme={theme} />;
      case 'add':
        return <AddAlarmScreen onChangeScreen={navigateToScreen} onSave={onSaveAlarm} initialAlarm={editingAlarm} theme={theme} />;
      case 'ringing':
        return (
          <RingingScreen
            onChangeScreen={navigateToScreen}
            alarmLabel={ringingAlarm?.label ?? 'Alarm'}
            snoozeLeft={snoozeLeft}
            snoozeMinutes={ringingAlarm?.snoozeMinutes ?? 5}
            onSnooze={onSnooze}
            onDismiss={() => {
              void playTouchSound();
              setActiveScreen('alarm');
            }}
            theme={theme}
          />
        );
      default:
        return null;
    }
  };

  const quickTarget = alarm.alarms.find((item) => item.id === quickActionAlarmId) ?? null;

  return (
    <View className="flex-1" style={{ backgroundColor: theme === 'dark' ? '#07090f' : '#eef2f7' }}>
      {theme === 'dark' ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', top: -160, left: -120, width: 360, height: 360, borderRadius: 180, backgroundColor: 'rgba(124,92,252,0.20)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', bottom: -180, right: -120, width: 400, height: 400, borderRadius: 200, backgroundColor: 'rgba(56,189,248,0.15)' }} />
        </>
      ) : null}

      <Animated.View className="flex-1" style={{ opacity: screenFade, transform: [{ scale: screenScale }] }}>
        {renderScreen()}
      </Animated.View>
      <BottomTabBar active={mapToTab(activeScreen)} onChange={navigateToScreen} theme={theme} />

      <BottomSheet
        ref={quickSheetRef}
        index={-1}
        snapPoints={['30%']}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: theme === 'dark' ? '#111425' : '#f8fafc', borderTopLeftRadius: 26, borderTopRightRadius: 26 }}
        handleIndicatorStyle={{ backgroundColor: theme === 'dark' ? '#3d3b5c' : '#94a3b8' }}
        backdropComponent={(props) => <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.6} />}
      >
        <BottomSheetView className="px-5 pt-2">
          <Text className={`mb-3 font-syne text-[11px] uppercase tracking-[3px] ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>Quick Actions</Text>
          <Text className={`mb-4 font-dm text-sm ${theme === 'dark' ? 'text-text' : 'text-[#111827]'}`}>{quickTarget ? `${quickTarget.hour}:${`${quickTarget.minute}`.padStart(2, '0')} ${quickTarget.period} · ${quickTarget.label}` : 'Alarm'}</Text>

          <View className="gap-2">
            <Pressable
              onPress={() => {
                if (!quickTarget) return;
                void playTouchSound();
                closeQuickSheet();
                onAlarmPress(quickTarget.id);
              }}
              className={`flex-row items-center justify-between rounded-2xl border px-4 py-3 ${theme === 'dark' ? 'border-border bg-card' : 'border-[#d7d9df] bg-[#f8fafc]'}`}
            >
              <Text className={`font-dmMedium ${theme === 'dark' ? 'text-text' : 'text-[#111827]'}`}>Edit Alarm</Text>
              <Ionicons name="create-outline" size={18} color="#7c5cfc" />
            </Pressable>

            <Pressable
              onPress={() => {
                if (!quickTarget) return;
                void playTouchSound();
                void alarm.deleteAlarm(quickTarget.id);
                closeQuickSheet();
              }}
              className="flex-row items-center justify-between rounded-2xl border border-[#f43f5e55] bg-[#f43f5e1f] px-4 py-3"
            >
              <Text className="font-dmMedium text-danger">Delete Alarm</Text>
              <Ionicons name="trash-outline" size={18} color="#f43f5e" />
            </Pressable>
          </View>
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
};

