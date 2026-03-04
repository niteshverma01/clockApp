import React from 'react';
import { Text, View } from 'react-native';

type Props = { children: React.ReactNode };

export const PhoneShell = ({ children }: Props) => (
  <View className="w-full max-w-[420px] self-center rounded-[44px] border border-border bg-bg shadow-2xl">
    <View className="absolute left-1/2 top-0 z-20 h-[30px] w-[120px] -translate-x-1/2 rounded-b-[20px] bg-black" />
    <View className="mt-1 flex-row items-center justify-between px-7 pb-2 pt-3">
      <Text className="font-dmMedium text-xs text-text">9:41</Text>
      <Text className="font-dmMedium text-xs text-text">????</Text>
      <Text className="font-dmMedium text-xs text-text">? 87%</Text>
    </View>
    <View className="min-h-[760px]">{children}</View>
  </View>
);
