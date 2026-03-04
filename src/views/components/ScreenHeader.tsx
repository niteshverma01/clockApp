import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { playTouchSound } from '../../core/audio/soundManager';

type Props = {
  title: string;
  rightLabel?: string;
  onRightPress?: () => void;
  leftLabel?: string;
  onLeftPress?: () => void;
  rightContent?: React.ReactNode;
  theme?: 'dark' | 'light';
};

export const ScreenHeader = ({ title, rightLabel, onRightPress, leftLabel, onLeftPress, rightContent, theme = 'dark' }: Props) => (
  <View className="flex-row items-center justify-between px-6 pb-3 pt-3">
    {leftLabel ? (
      <Pressable
        onPress={() => {
          void playTouchSound();
          onLeftPress?.();
        }}
        className={`rounded-xl border px-3 py-2 ${theme === 'dark' ? 'border-[#2d3045] bg-[#ffffff0a]' : 'border-[#e2e8f0] bg-[#f8fafc]'}`}
      >
        <Text className={`font-dmMedium text-[13px] ${theme === 'dark' ? 'text-sub' : 'text-[#334155]'}`}>{leftLabel}</Text>
      </Pressable>
    ) : <View className="w-14" />}

    <View className="items-center">
      <Text className={`font-syneExtra text-[24px] ${theme === 'dark' ? 'text-text' : 'text-[#0b1a26]'}`}>{title}</Text>
      <View className={`mt-1 h-[2px] w-9 rounded-full ${theme === 'dark' ? 'bg-[#7c5cfc88]' : 'bg-[#6d28d966]'}`} />
    </View>

    {rightContent ? rightContent : rightLabel ? (
      <Pressable
        onPress={() => {
          void playTouchSound();
          onRightPress?.();
        }}
        className="h-[42px] w-[42px] items-center justify-center rounded-[13px] border border-[#9b84ff] bg-accent shadow-sm"
      >
        <Text className="font-syneMedium text-lg text-white">{rightLabel}</Text>
      </Pressable>
    ) : <View className="w-14" />}
  </View>
);
