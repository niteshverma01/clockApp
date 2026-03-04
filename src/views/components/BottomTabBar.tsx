import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';
import { AppScreen } from '../../models/app.model';
import { playTouchSound } from '../../core/audio/soundManager';

const tabs: { key: AppScreen; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'alarm', label: 'Alarm', icon: 'alarm-outline' },
  { key: 'clock', label: 'Clock', icon: 'time-outline' },
  { key: 'timer', label: 'Timer', icon: 'timer-outline' },
  { key: 'stopwatch', label: 'Stopwatch', icon: 'speedometer-outline' },
];

type Props = { active: AppScreen; onChange: (screen: AppScreen) => void; theme: 'dark' | 'light' };

export const BottomTabBar = ({ active, onChange, theme }: Props) => (
  <View
    className="mx-3 mb-3 overflow-hidden rounded-[22px] border"
    style={{
      borderColor: theme === 'dark' ? 'rgba(124,92,252,0.26)' : '#d7d9df',
      shadowColor: theme === 'dark' ? '#000' : '#1e293b',
      shadowOpacity: 0.12,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 4,
    }}
  >
    <LinearGradient
      colors={theme === 'dark' ? ['rgba(26,29,46,0.96)', 'rgba(14,16,29,0.96)'] : ['#ffffff', '#f8fafc']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="px-2 py-2"
    >
      <View className="flex-row items-center justify-between">
        {tabs.map((tab) => {
          const isActive = active === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                void playTouchSound();
                onChange(tab.key);
              }}
              className="mx-1 flex-1 items-center rounded-xl px-2 py-2.5"
              style={{
                backgroundColor: isActive ? (theme === 'dark' ? 'rgba(124,92,252,0.18)' : 'rgba(124,92,252,0.10)') : 'transparent',
                borderWidth: isActive ? 1 : 0,
                borderColor: isActive ? (theme === 'dark' ? 'rgba(124,92,252,0.30)' : 'rgba(109,40,217,0.35)') : 'transparent',
              }}
            >
              <Ionicons name={tab.icon} size={19} color={isActive ? (theme === 'dark' ? '#d4c8ff' : '#6d28d9') : theme === 'dark' ? '#8b89aa' : '#64748b'} />
              <Text className="mt-1 font-dmMedium text-[11px]" style={{ color: isActive ? (theme === 'dark' ? '#d4c8ff' : '#6d28d9') : theme === 'dark' ? '#8b89aa' : '#64748b' }}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </LinearGradient>
  </View>
);
