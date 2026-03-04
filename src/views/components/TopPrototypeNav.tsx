import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppScreen } from '../../models/app.model';

const navItems: { key: AppScreen; label: string }[] = [
  { key: 'alarm', label: '? Alarm' },
  { key: 'clock', label: '?? Clock' },
  { key: 'timer', label: '? Timer' },
  { key: 'stopwatch', label: '?? Stopwatch' },
  { key: 'add', label: '? Add Alarm' },
  { key: 'ringing', label: '?? Ringing' },
];

type Props = { active: AppScreen; onChange: (screen: AppScreen) => void };

export const TopPrototypeNav = ({ active, onChange }: Props) => (
  <View className="mx-4 mb-3 mt-2 flex-row flex-wrap justify-center rounded-2xl border border-border bg-surface p-1.5">
    {navItems.map((item) => {
      const isActive = active === item.key;
      return (
        <Pressable key={item.key} onPress={() => onChange(item.key)} className={`m-1 rounded-xl px-3 py-2 ${isActive ? 'bg-accent' : 'bg-transparent'}`}>
          <Text className={`font-syne text-[11px] ${isActive ? 'text-white' : 'text-sub'}`}>{item.label}</Text>
        </Pressable>
      );
    })}
  </View>
);
