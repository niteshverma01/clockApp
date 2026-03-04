import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { playTouchSound } from '../../core/audio/soundManager';
import { Alarm } from '../../models/alarm.model';
import { AppScreen } from '../../models/app.model';
import { ScreenHeader } from '../components/ScreenHeader';

type Props = {
  onChangeScreen: (screen: AppScreen) => void;
  onSave: (payload: Omit<Alarm, 'id'>) => Promise<void> | void;
  initialAlarm?: Alarm | null;
  theme: 'dark' | 'light';
};

const ITEM_HEIGHT = 46;
const VISIBLE_ITEMS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

const hours = Array.from({ length: 12 }, (_, i) => `${i + 1}`.padStart(2, '0'));
const minutes = Array.from({ length: 60 }, (_, i) => `${i}`.padStart(2, '0'));

const WheelColumn = ({
  data,
  selected,
  onSelect,
  theme,
  onTouchStart,
  onTouchEnd,
}: {
  data: string[];
  selected: string;
  onSelect: (value: string) => void;
  theme: 'dark' | 'light';
  onTouchStart?: () => void;
  onTouchEnd?: () => void;
}) => {
  const ref = useRef<ScrollView>(null);

  useEffect(() => {
    const idx = Math.max(0, data.indexOf(selected));
    ref.current?.scrollTo({ y: idx * ITEM_HEIGHT, animated: false });
  }, [data, selected]);

  return (
    <View className={`relative w-[88px] overflow-hidden rounded-2xl border ${theme === 'dark' ? 'border-border bg-card2' : 'border-[#d7d9df] bg-[#f8fafc]'}`} style={{ height: WHEEL_HEIGHT }}>
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={ITEM_HEIGHT}
        nestedScrollEnabled
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        onScrollEndDrag={onTouchEnd}
        contentContainerStyle={{ paddingVertical: (WHEEL_HEIGHT - ITEM_HEIGHT) / 2 }}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
          const safe = Math.max(0, Math.min(data.length - 1, idx));
          onSelect(data[safe]);
          onTouchEnd?.();
        }}
      >
        {data.map((item, index) => {
          const active = item === selected;
          return (
            <View key={`${item}-${index}`} style={{ height: ITEM_HEIGHT }} className="items-center justify-center">
              <Text className={`font-syneExtra text-[28px] ${active ? (theme === 'dark' ? 'text-accent2' : 'text-[#5b21b6]') : theme === 'dark' ? 'text-dim' : 'text-[#9ca3af]'}`}>{item}</Text>
            </View>
          );
        })}
      </ScrollView>
      <View pointerEvents="none" className="absolute left-0 right-0" style={{ top: (WHEEL_HEIGHT - ITEM_HEIGHT) / 2, height: ITEM_HEIGHT }}>
        <View className="h-full rounded-xl border border-accent/50" />
      </View>
    </View>
  );
};

export const AddAlarmScreen = ({ onChangeScreen, onSave, initialAlarm, theme }: Props) => {
  const [hourText, setHourText] = useState('06');
  const [minuteText, setMinuteText] = useState('30');
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [label, setLabel] = useState('Good Morning');
  const [days, setDays] = useState<boolean[]>([true, true, true, true, true, false, false]);
  const [snoozeMinutes, setSnoozeMinutes] = useState('5');
  const [snoozeLimit, setSnoozeLimit] = useState('2');
  const [screenScrollEnabled, setScreenScrollEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const shimmerX = useRef(new Animated.Value(-220)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(shimmerX, { toValue: 220, duration: 2200, useNativeDriver: true }));
    shimmerX.setValue(-220);
    loop.start();
    return () => loop.stop();
  }, [shimmerX]);

  useEffect(() => {
    if (!initialAlarm) {
      setHourText('06');
      setMinuteText('30');
      setPeriod('AM');
      setLabel('Good Morning');
      setDays([true, true, true, true, true, false, false]);
      setSnoozeMinutes('5');
      setSnoozeLimit('2');
      return;
    }

    setHourText(`${initialAlarm.hour}`.padStart(2, '0'));
    setMinuteText(`${initialAlarm.minute}`.padStart(2, '0'));
    setPeriod(initialAlarm.period);
    setLabel(initialAlarm.label);
    setDays(initialAlarm.days);
    setSnoozeMinutes(`${initialAlarm.snoozeMinutes}`);
    setSnoozeLimit(`${initialAlarm.snoozeLimit}`);
  }, [initialAlarm]);

  const previewTime = useMemo(() => `${hourText}:${minuteText} ${period}`, [hourText, minuteText, period]);

  const toggleDay = (index: number) => {
    void playTouchSound();
    setDays((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const saveAlarm = async () => {
    if (isSaving) return;
    setIsSaving(true);
    const snoozeM = Math.max(1, Math.min(30, Number(snoozeMinutes) || 5));
    const snoozeL = Math.max(1, Math.min(10, Number(snoozeLimit) || 2));

    try {
      await onSave({
        hour: Math.max(1, Math.min(12, Number(hourText) || 6)),
        minute: Math.max(0, Math.min(59, Number(minuteText) || 0)),
        period,
        label: label.trim() || 'Alarm',
        days,
        enabled: true,
        snoozeMinutes: snoozeM,
        snoozeLimit: snoozeL,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View className="flex-1 px-5 pb-4">
      <ScreenHeader title={initialAlarm ? 'Edit Alarm' : 'New Alarm'} leftLabel="Back" onLeftPress={() => onChangeScreen('alarm')} theme={theme} />

      <ScrollView scrollEnabled={screenScrollEnabled} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <LinearGradient
          colors={theme === 'dark' ? ['#141328', '#1a1835'] : ['#ffffff', '#f3f7ff']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className={`overflow-hidden rounded-[22px] border p-4 ${theme === 'dark' ? 'border-border' : 'border-[#d7d9df]'}`}
        >
          <View className="mb-2 items-center">
            <Text className={`font-dmMedium text-[11px] uppercase tracking-[2px] ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>Scroll To Set Time</Text>
          </View>

          <View className="flex-row items-center justify-center gap-3 py-2">
            <WheelColumn
              data={hours}
              selected={hourText}
              onSelect={setHourText}
              theme={theme}
              onTouchStart={() => setScreenScrollEnabled(false)}
              onTouchEnd={() => setScreenScrollEnabled(true)}
            />
            <Text className="font-syneExtra text-5xl" style={{ color: theme === 'dark' ? '#7c5cfc' : '#6d28d9' }}>:</Text>
            <WheelColumn
              data={minutes}
              selected={minuteText}
              onSelect={setMinuteText}
              theme={theme}
              onTouchStart={() => setScreenScrollEnabled(false)}
              onTouchEnd={() => setScreenScrollEnabled(true)}
            />

            <View className="ml-1 gap-1">
              <Pressable className={`rounded-[10px] px-3 py-2 ${period === 'AM' ? 'bg-accent' : theme === 'dark' ? 'bg-card2' : 'bg-[#eef2f7]'}`} onPress={() => { void playTouchSound(); setPeriod('AM'); }}><Text className={`font-dmMedium text-[13px] ${period === 'AM' ? 'text-white' : theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>AM</Text></Pressable>
              <Pressable className={`rounded-[10px] px-3 py-2 ${period === 'PM' ? 'bg-accent' : theme === 'dark' ? 'bg-card2' : 'bg-[#eef2f7]'}`} onPress={() => { void playTouchSound(); setPeriod('PM'); }}><Text className={`font-dmMedium text-[13px] ${period === 'PM' ? 'text-white' : theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>PM</Text></Pressable>
            </View>
          </View>
        </LinearGradient>

        <View className={`mb-4 mt-4 flex-row rounded-2xl border px-4 py-3 ${theme === 'dark' ? 'border-border bg-[#7c5cfc1e]' : 'border-[#d7d9df] bg-[#f5f7fb]'}`}>
          <Text className={`flex-1 font-dm text-xs leading-5 ${theme === 'dark' ? 'text-sub' : 'text-[#475569]'}`}>Selected: <Text style={{ color: theme === 'dark' ? '#c4b5fd' : '#5b21b6' }}>{previewTime}</Text></Text>
        </View>

        <Text className={`mb-3 font-dmMedium text-[11px] uppercase tracking-[2px] ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>Repeat Days</Text>
        <View className="mb-4 flex-row justify-between">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, idx) => (
            <Pressable key={`${d}-${idx}`} onPress={() => toggleDay(idx)} className={`h-10 w-10 items-center justify-center rounded-xl border ${days[idx] ? 'border-transparent bg-accent' : theme === 'dark' ? 'border-border bg-card2' : 'border-[#d7d9df] bg-[#f3f4f6]'}`}>
              <Text className={`font-dmMedium text-[11px] ${days[idx] ? 'text-white' : theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>{d}</Text>
            </Pressable>
          ))}
        </View>

        <View className="mb-3 flex-row gap-2">
          <View className="flex-1">
            <Text className={`mb-1 font-dm text-xs ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>Snooze (min)</Text>
            <TextInput keyboardType="number-pad" maxLength={2} value={snoozeMinutes} onChangeText={setSnoozeMinutes} className={`rounded-xl border px-3 py-2.5 font-dm text-sm ${theme === 'dark' ? 'border-border bg-card text-text' : 'border-[#d7d9df] bg-white text-[#111827]'}`} />
          </View>
          <View className="flex-1">
            <Text className={`mb-1 font-dm text-xs ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>Snooze Limit</Text>
            <TextInput keyboardType="number-pad" maxLength={2} value={snoozeLimit} onChangeText={setSnoozeLimit} className={`rounded-xl border px-3 py-2.5 font-dm text-sm ${theme === 'dark' ? 'border-border bg-card text-text' : 'border-[#d7d9df] bg-white text-[#111827]'}`} />
          </View>
        </View>

        <TextInput value={label} onChangeText={setLabel} placeholder="Alarm label" placeholderTextColor={theme === 'dark' ? '#8b89aa' : '#94a3b8'} className={`mb-3 rounded-2xl border px-4 py-3.5 font-dm text-sm ${theme === 'dark' ? 'border-border bg-card text-text' : 'border-[#d7d9df] bg-white text-[#111827]'}`} />

        <Pressable disabled={isSaving} className={`mt-4 overflow-hidden rounded-[20px] ${isSaving ? 'opacity-70' : ''}`} onPress={() => { void playTouchSound(); void saveAlarm(); }}>
          <LinearGradient
            colors={initialAlarm ? ['#67e8f9', '#7c5cfc'] : ['#7c5cfc', '#a78bfa']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="items-center overflow-hidden py-4.5"
          >
            <Text className="font-dmMedium text-[15px] uppercase tracking-[1px] text-white">
              {isSaving ? 'Saving...' : initialAlarm ? 'Update Alarm' : 'Save Alarm'}
            </Text>
            <Text className="mt-0.5 font-dm text-[11px] text-white/80">
              {initialAlarm ? 'Changes will apply immediately' : 'Your alarm is ready'}
            </Text>
          <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, width: 90, transform: [{ translateX: shimmerX }, { skewX: '-20deg' }] }}><View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.2)' }} /></Animated.View>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );
};
