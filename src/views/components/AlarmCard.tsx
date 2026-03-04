import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { playTouchSound } from '../../core/audio/soundManager';
import { Alarm } from '../../models/alarm.model';
import { dayLabels } from '../../models/mock-data';

type Props = {
  alarm: Alarm;
  onToggle: (id: string) => void;
  onPress: (id: string) => void;
  onLongPress: (id: string) => void;
  theme: 'dark' | 'light';
};

export const AlarmCard = ({ alarm, onToggle, onPress, onLongPress, theme }: Props) => (
  <Pressable
    onPress={() => {
      void playTouchSound();
      onPress(alarm.id);
    }}
    onLongPress={() => {
      void playTouchSound();
      onLongPress(alarm.id);
    }}
    delayLongPress={320}
    className={`mx-5 mb-3 overflow-hidden rounded-[22px] border p-5 ${alarm.enabled ? '' : 'opacity-55'} ${theme === 'dark' ? 'border-border bg-card' : 'border-[#d7d9df] bg-white'}`}
  >
    <View className={`absolute left-0 top-0 h-full w-1 ${alarm.enabled ? 'bg-accent' : theme === 'dark' ? 'bg-[#4a466a]' : 'bg-[#cbd5e1]'}`} />
    <View className="mb-3 flex-row items-start justify-between">
      <View>
        <Text className={`font-syneExtra text-[40px] leading-[40px] ${theme === 'dark' ? 'text-text' : 'text-[#111827]'}`}>
          {alarm.hour}:{`${alarm.minute}`.padStart(2, '0')}
          <Text className={`font-dmMedium text-base ${theme === 'dark' ? 'text-sub' : 'text-[#6b7280]'}`}> {alarm.period}</Text>
        </Text>
        <Text className={`mt-1.5 font-dmMedium text-[14px] ${theme === 'dark' ? 'text-[#d8d6ea]' : 'text-[#334155]'}`}>{alarm.label}</Text>
        <Text className={`mt-1 font-dm text-[11px] ${theme === 'dark' ? 'text-dim' : 'text-[#9ca3af]'}`}>Snooze {alarm.snoozeMinutes}m · Limit {alarm.snoozeLimit}</Text>
      </View>
      <Pressable
        onPress={() => {
          void playTouchSound();
          onToggle(alarm.id);
        }}
        className={`h-[28px] w-[50px] rounded-full border ${alarm.enabled ? (theme === 'dark' ? 'border-[#9d87ff] bg-accent' : 'border-[#6d28d9] bg-[#7c3aed]') : theme === 'dark' ? 'border-[#4a466a] bg-dim' : 'border-[#cbd5e1] bg-[#cbd5e1]'}`}
      >
        <View className={`absolute top-[3px] h-[20px] w-[20px] rounded-full bg-white ${alarm.enabled ? 'right-1' : 'left-1'}`} />
      </Pressable>
    </View>

    <View className="mt-2 flex-row flex-wrap gap-1.5">
      {dayLabels.map((day, idx) => (
        <View key={`${alarm.id}-${day}`} className={`rounded-md px-2 py-1 ${alarm.days[idx] ? (theme === 'dark' ? 'bg-[#7c5cfc33]' : 'bg-[#ede9fe]') : theme === 'dark' ? 'bg-card2' : 'bg-[#eef2f7]'}`}>
          <Text className={`font-syne text-[10px] ${alarm.days[idx] ? (theme === 'dark' ? 'text-accent2' : 'text-[#5b21b6]') : theme === 'dark' ? 'text-dim' : 'text-[#9ca3af]'}`}>{day}</Text>
        </View>
      ))}
    </View>

    <Text className={`mt-3 font-dm text-[11px] ${theme === 'dark' ? 'text-dim' : 'text-[#94a3b8]'}`}>Tap to edit · Long press for actions</Text>
  </Pressable>
);
