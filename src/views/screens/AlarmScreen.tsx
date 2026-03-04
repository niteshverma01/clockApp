import React, { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { playTouchSound } from '../../core/audio/soundManager';
import { Alarm } from '../../models/alarm.model';
import { AppScreen } from '../../models/app.model';
import { AlarmCard } from '../components/AlarmCard';
import { ScreenHeader } from '../components/ScreenHeader';

type Props = {
  onChangeScreen: (screen: AppScreen) => void;
  alarms: Alarm[];
  nextAlarmText: string;
  nextAlarmSubText: string;
  toggleAlarm: (id: string) => void;
  onAlarmPress: (id: string) => void;
  onAlarmLongPress: (id: string) => void;
  onToggleTheme: () => void;
  onTestRinging: () => void;
  onTestNotification: () => void;
  theme: 'dark' | 'light';
};

export const AlarmScreen = ({
  onChangeScreen,
  alarms,
  nextAlarmSubText,
  nextAlarmText,
  toggleAlarm,
  onAlarmPress,
  onAlarmLongPress,
  onToggleTheme,
  onTestRinging,
  onTestNotification,
  theme,
}: Props) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const pulse = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.8, duration: 900, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View className="flex-1 px-1 pb-2 pt-1">
      <ScreenHeader
        title="Alarms"
        theme={theme}
        rightContent={(
          <View className="flex-row items-center gap-2">
            <Pressable onPress={() => onChangeScreen('add')} className="h-[42px] w-[42px] items-center justify-center rounded-[13px] border border-[#9b84ff] bg-accent">
              <Ionicons name="add" size={22} color="#fff" />
            </Pressable>
            <Pressable onPress={() => { void playTouchSound(); setMenuOpen((prev) => !prev); }} className={`h-[42px] w-[42px] items-center justify-center rounded-[13px] border ${theme === 'dark' ? 'border-border bg-card2' : 'border-[#d7d9df] bg-white'}`}>
              <Ionicons name="menu" size={20} color="#7c5cfc" />
            </Pressable>
          </View>
        )}
      />

      {menuOpen && (
        <View className={`mx-5 mb-3 overflow-hidden rounded-2xl border p-2 ${theme === 'dark' ? 'border-border bg-card' : 'border-[#d7d9df] bg-white'}`}>
          <Pressable className="flex-row items-center gap-2 rounded-lg px-3 py-2" onPress={() => { void playTouchSound(); setMenuOpen(false); onTestRinging(); }}>
            <Ionicons name="notifications-outline" size={16} color="#7c5cfc" />
            <Text className={`font-dmMedium text-sm ${theme === 'dark' ? 'text-text' : 'text-[#0b1a26]'}`}>Test Ringing Screen</Text>
          </Pressable>
          <View className={`mx-2 h-px ${theme === 'dark' ? 'bg-[#2f3248]' : 'bg-[#e2e8f0]'}`} />
          <Pressable className="flex-row items-center gap-2 rounded-lg px-3 py-2" onPress={() => { void playTouchSound(); setMenuOpen(false); onTestNotification(); }}>
            <Ionicons name="radio-outline" size={16} color="#7c5cfc" />
            <Text className={`font-dmMedium text-sm ${theme === 'dark' ? 'text-text' : 'text-[#0b1a26]'}`}>Test Notification (10 sec)</Text>
          </Pressable>
          <View className={`mx-2 h-px ${theme === 'dark' ? 'bg-[#2f3248]' : 'bg-[#e2e8f0]'}`} />
          <Pressable className="flex-row items-center gap-2 rounded-lg px-3 py-2" onPress={() => { void playTouchSound(); setMenuOpen(false); onToggleTheme(); }}>
            <Ionicons name={theme === 'dark' ? 'sunny-outline' : 'moon-outline'} size={16} color="#7c5cfc" />
            <Text className={`font-dmMedium text-sm ${theme === 'dark' ? 'text-text' : 'text-[#0b1a26]'}`}>Switch Theme</Text>
          </Pressable>
        </View>
      )}

      <LinearGradient
        colors={theme === 'dark' ? ['rgba(124,92,252,0.22)', 'rgba(124,92,252,0.08)'] : ['#f5f7fb', '#eef2ff']}
        className={`mx-5 mb-4 flex-row items-center overflow-hidden rounded-2xl border px-4 py-3.5 ${theme === 'dark' ? 'border-border' : 'border-[#d7d9df]'}`}
      >
        <Animated.View className="mr-3 h-2.5 w-2.5 rounded-full bg-success" style={{ opacity: pulse, transform: [{ scale: pulse }] }} />
        <View className="flex-1">
          <Text className="font-dmMedium text-[13px]" style={{ color: theme === 'dark' ? '#a78bfa' : '#5b21b6' }}>{nextAlarmText}</Text>
          <Text className={`font-dm text-xs ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}>{nextAlarmSubText}</Text>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        {alarms.map((item) => (
          <AlarmCard key={item.id} alarm={item} onToggle={toggleAlarm} onPress={onAlarmPress} onLongPress={onAlarmLongPress} theme={theme} />
        ))}
      </ScrollView>
    </View>
  );
};
