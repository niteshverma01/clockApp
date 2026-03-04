import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useStopwatchController } from '../../controllers/useStopwatchController';
import { AppScreen } from '../../models/app.model';
import { ScreenHeader } from '../components/ScreenHeader';

type Props = { onChangeScreen: (screen: AppScreen) => void; theme: 'dark' | 'light' };

export const StopwatchScreen = ({ onChangeScreen, theme }: Props) => {
  const { display, laps, milliseconds, isRunning, toggleRunning, addLap, reset } = useStopwatchController();

  return (
    <View className="flex-1 pb-2">
      <ScreenHeader title="Stopwatch" theme={theme} />
      <ScrollView className="flex-1 px-6 pt-2" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <LinearGradient
          colors={theme === 'dark' ? ['rgba(18,21,34,0.95)', 'rgba(11,13,23,0.95)'] : ['#ffffff', '#f7f9ff']}
          className="items-center overflow-hidden rounded-2xl border py-5"
          style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.22)' : '#d7d9df' }}
        >
          <Text className="mt-1 font-syneExtra text-[56px]" style={{ color: theme === 'dark' ? '#a78bfa' : '#5b21b6' }}>{display}</Text>
          <Text className="mb-6 font-dmMedium text-[22px]" style={{ color: theme === 'dark' ? '#7c5cfc' : '#6d28d9' }}>{milliseconds}</Text>
          <View className="mb-1 flex-row gap-5">
            <Pressable onPress={addLap} className="h-14 w-16 items-center justify-center rounded-[18px] border" style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f3f4f6' }}>
              <Ionicons name="flag-outline" size={20} color={theme === 'dark' ? '#8b89aa' : '#475569'} />
            </Pressable>
            <Pressable onPress={toggleRunning} className="h-[72px] w-[88px] items-center justify-center rounded-[22px] border border-[#9b84ff] bg-accent">
              <Ionicons name={isRunning ? 'pause' : 'play'} size={26} color="#fff" />
            </Pressable>
            <Pressable onPress={reset} className="h-14 w-16 items-center justify-center rounded-[18px] border" style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f3f4f6' }}>
              <Ionicons name="refresh-outline" size={20} color={theme === 'dark' ? '#8b89aa' : '#475569'} />
            </Pressable>
          </View>
        </LinearGradient>

        <Text className="mb-3 mt-4 font-dmMedium text-[11px] uppercase tracking-[2px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>Lap Times</Text>
        {laps.length === 0 ? (
          <View className="rounded-xl border px-4 py-4" style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.22)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : '#ffffff' }}>
            <Text className="font-dm" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>No laps yet. Start and tap flag.</Text>
          </View>
        ) : (
          laps.map((lap) => {
            const neutralBg = theme === 'dark' ? 'rgba(255,255,255,0.03)' : '#ffffff';
            const neutralBorder = theme === 'dark' ? 'rgba(124,92,252,0.22)' : '#d7d9df';
            const borderColor = lap.tone === 'best' ? '#10b98166' : lap.tone === 'worst' ? '#f43f5e66' : neutralBorder;
            const bgColor = lap.tone === 'best' ? 'rgba(16,185,129,0.10)' : lap.tone === 'worst' ? 'rgba(244,63,94,0.10)' : neutralBg;

            return (
              <View key={lap.id} className="mb-2 flex-row items-center justify-between overflow-hidden rounded-xl border px-4 py-3" style={{ borderColor, backgroundColor: bgColor }}>
                <Text className="w-10 font-dmMedium text-xs" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{lap.label}</Text>
                <Text className="font-syneExtra text-[18px]" style={{ color: lap.tone === 'best' ? '#10b981' : lap.tone === 'worst' ? '#f43f5e' : theme === 'dark' ? '#f1f0ff' : '#111827' }}>{lap.time}</Text>
                <View className="rounded-md px-2 py-1" style={{ backgroundColor: lap.tone === 'best' ? 'rgba(16,185,129,0.2)' : lap.tone === 'worst' ? 'rgba(244,63,94,0.2)' : theme === 'dark' ? 'rgba(255,255,255,0.06)' : '#eef2f7' }}>
                  <Text className="font-dmMedium text-[10px]" style={{ color: lap.tone === 'best' ? '#10b981' : lap.tone === 'worst' ? '#f43f5e' : theme === 'dark' ? '#8b89aa' : '#6b7280' }}>
                    {lap.tone === 'best' ? 'BEST' : lap.tone === 'worst' ? 'SLOW' : 'MID'}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};
