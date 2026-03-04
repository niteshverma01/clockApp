import React, { useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { playTouchSound } from '../../core/audio/soundManager';
import { useTimerController } from '../../controllers/useTimerController';
import { AppScreen } from '../../models/app.model';
import { ScreenHeader } from '../components/ScreenHeader';

type Props = { onChangeScreen: (screen: AppScreen) => void; theme: 'dark' | 'light' };

export const TimerScreen = ({ onChangeScreen, theme }: Props) => {
  const {
    activePreset,
    miniTimers,
    presets,
    setActivePresetId,
    timerText,
    progress,
    isRunning,
    toggleRunning,
    reset,
    addMinute,
    customMinutes,
    setCustomMinutes,
    applyCustomMinutes,
  } = useTimerController();

  const dashOffset = 628 * (1 - progress);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.05, duration: 850, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 850, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View className="flex-1 pb-2">
      <ScreenHeader title="Timer" theme={theme} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 22 }}>
        <View className="items-center px-6 pt-1">
          <LinearGradient
            colors={theme === 'dark' ? ['rgba(24,27,44,0.96)', 'rgba(12,15,27,0.96)'] : ['#ffffff', '#f3f7ff']}
            className="mb-5 mt-2 h-[252px] w-[252px] items-center justify-center overflow-hidden rounded-full border"
            style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.24)' : '#d7d9df' }}
          >
            <Svg width={240} height={240} viewBox="0 0 240 240">
              <Defs>
                <SvgGradient id="timerGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor="#7c5cfc" />
                  <Stop offset="1" stopColor="#67e8f9" />
                </SvgGradient>
              </Defs>
              <Circle cx={120} cy={120} r={100} fill="none" stroke={theme === 'dark' ? '#22253a' : '#dbe4f5'} strokeWidth={12} />
              <Circle cx={120} cy={120} r={100} fill="none" stroke="url(#timerGrad)" strokeWidth={12} strokeDasharray={628} strokeDashoffset={dashOffset} strokeLinecap="round" rotation={-90} origin="120, 120" />
            </Svg>
            <View className="absolute items-center">
              <Text className="font-syneExtra text-[44px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#101828' }}>{timerText}</Text>
              <Text className="font-dm text-xs" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{activePreset.label}</Text>
            </View>
          </LinearGradient>

          <View className="mb-5 flex-row flex-wrap justify-center gap-2.5">
            {presets.map((preset) => {
              const active = preset.id === activePreset.id;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => {
                    void playTouchSound();
                    setActivePresetId(preset.id);
                  }}
                  className="rounded-xl border px-4 py-2"
                  style={{
                    borderColor: active ? 'rgba(124,92,252,0.45)' : theme === 'dark' ? 'rgba(124,92,252,0.18)' : '#d7d9df',
                    backgroundColor: active ? 'rgba(124,92,252,0.22)' : theme === 'dark' ? 'rgba(255,255,255,0.03)' : '#ffffff',
                  }}
                >
                  <Text className="font-dmMedium text-xs" style={{ color: active ? (theme === 'dark' ? '#d4c8ff' : '#5b21b6') : (theme === 'dark' ? '#a78bfa' : '#6b7280') }}>{preset.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <LinearGradient
            colors={theme === 'dark' ? ['rgba(18,21,34,0.94)', 'rgba(12,14,25,0.94)'] : ['#ffffff', '#f7f9ff']}
            className="mb-4 w-full overflow-hidden rounded-2xl border p-3.5"
            style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.22)' : '#d7d9df' }}
          >
            <Text className="mb-2 font-dmMedium text-[11px] uppercase tracking-[2px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>Custom Timer</Text>
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={() => {
                    void playTouchSound();
                    setCustomMinutes((v) => Math.max(1, v - 1));
                  }}
                  className="h-10 w-10 items-center justify-center rounded-xl border"
                  style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f3f4f6' }}
                >
                  <Ionicons name="remove" size={18} color={theme === 'dark' ? '#8b89aa' : '#475569'} />
                </Pressable>
                <Text className="font-syneExtra text-[28px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#111827' }}>{customMinutes}m</Text>
                <Pressable
                  onPress={() => {
                    void playTouchSound();
                    setCustomMinutes((v) => Math.min(180, v + 1));
                  }}
                  className="h-10 w-10 items-center justify-center rounded-xl border"
                  style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f3f4f6' }}
                >
                  <Ionicons name="add" size={18} color={theme === 'dark' ? '#8b89aa' : '#475569'} />
                </Pressable>
              </View>

              <Pressable onPress={() => { void playTouchSound(); applyCustomMinutes(); }} className="rounded-xl border border-[#9b84ff] bg-accent px-4 py-2.5">
                <Text className="font-dmMedium text-xs uppercase tracking-[1px] text-white">Apply</Text>
              </Pressable>
            </View>
          </LinearGradient>

          <View className="mb-5 flex-row items-center gap-4">
            <Pressable onPress={() => { void playTouchSound(); reset(); }} className="h-14 w-14 items-center justify-center rounded-[18px] border" style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f3f4f6' }}>
              <Ionicons name="refresh-outline" size={20} color={theme === 'dark' ? '#8b89aa' : '#475569'} />
            </Pressable>
            <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <Pressable onPress={() => { void playTouchSound(); toggleRunning(); }} className="h-[74px] w-[74px] items-center justify-center rounded-[23px] border border-[#9b84ff] bg-accent">
              <Ionicons name={isRunning ? 'pause' : 'play'} size={28} color="#fff" />
            </Pressable>
          </Animated.View>
            <Pressable onPress={() => { void playTouchSound(); addMinute(); }} className="h-14 w-14 items-center justify-center rounded-[18px] border" style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f3f4f6' }}>
              <Ionicons name="add" size={20} color={theme === 'dark' ? '#8b89aa' : '#475569'} />
            </Pressable>
          </View>

          <View className="w-full">
            <Text className="mb-2 font-dmMedium text-[11px] uppercase tracking-[2px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>Active Timers</Text>
            {miniTimers.map((timer) => (
              <LinearGradient
                key={timer.id}
                colors={theme === 'dark' ? ['rgba(18,21,34,0.92)', 'rgba(12,14,25,0.92)'] : ['#ffffff', '#f8fafc']}
                className="mb-2.5 overflow-hidden rounded-2xl border px-4 py-3"
                style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df' }}
              >
                <View className="flex-row items-center justify-between">
                  <Text className="font-dmMedium text-[13px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#111827' }}>{timer.name}</Text>
                  <Text className="font-syne text-lg" style={{ color: theme === 'dark' ? '#a78bfa' : '#5b21b6' }}>{timer.time}</Text>
                </View>
                <View className="mt-2 h-[3px] overflow-hidden rounded" style={{ backgroundColor: theme === 'dark' ? '#3d3b5c' : '#cbd5e1' }}>
                  <View className="h-[3px] rounded" style={{ width: `${timer.progress * 100}%`, backgroundColor: '#7c5cfc' }} />
                </View>
              </LinearGradient>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};
