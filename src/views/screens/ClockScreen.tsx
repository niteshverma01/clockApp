import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, Text, View } from 'react-native';
import { useClockController } from '../../controllers/useClockController';
import { AppScreen } from '../../models/app.model';
import { ScreenHeader } from '../components/ScreenHeader';

type Props = { onChangeScreen: (screen: AppScreen) => void; theme: 'dark' | 'light' };

const DigitTile = ({ value, theme }: { value: string; theme: 'dark' | 'light' }) => (
  <View
    className="mx-1 h-[82px] w-[66px] items-center justify-center rounded-xl border"
    style={{
      borderColor: theme === 'dark' ? 'rgba(124,92,252,0.3)' : '#d7d9df',
      backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#ffffff',
      shadowColor: '#7c5cfc',
      shadowOpacity: theme === 'dark' ? 0.24 : 0.06,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
      elevation: 3,
    }}
  >
    <Text className="font-syneExtra text-[40px] leading-[42px]" style={{ color: theme === 'dark' ? '#f7f5ff' : '#101828' }}>{value}</Text>
  </View>
);

export const ClockScreen = ({ onChangeScreen, theme }: Props) => {
  const { liveDate, liveSeconds, liveTime, worldClocks } = useClockController();
  const [h1, h2, m1, m2] = liveTime.replace(':', '').split('');

  return (
    <View className="flex-1 pb-2">
      <ScreenHeader title="World Clock" theme={theme} />

      <LinearGradient
        colors={theme === 'dark' ? ['rgba(20,24,40,0.95)', 'rgba(11,14,26,0.95)'] : ['#ffffff', '#f5f8ff']}
        className="mx-5 overflow-hidden rounded-[24px] border px-4 pb-5 pt-4"
        style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.24)' : '#d7d9df' }}
      >
        <Text className="text-center font-dmMedium text-[11px] uppercase tracking-[2px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{liveDate}</Text>

        <View className="mt-3 flex-row items-center justify-center">
          <DigitTile value={h1} theme={theme} />
          <DigitTile value={h2} theme={theme} />
          <Text className="mx-1 mt-[-4px] font-syneExtra text-[40px]" style={{ color: theme === 'dark' ? '#7c5cfc' : '#6d28d9' }}>:</Text>
          <DigitTile value={m1} theme={theme} />
          <DigitTile value={m2} theme={theme} />
        </View>

        <Text className="mt-3 text-center font-dmMedium text-[24px]" style={{ color: theme === 'dark' ? '#7c5cfc' : '#6d28d9' }}>{liveSeconds}</Text>
      </LinearGradient>

      <ScrollView className="mt-4 flex-1 px-5" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <Text className="mb-3 font-dmMedium text-[11px] uppercase tracking-[2px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>World Clocks</Text>
        {worldClocks.map((clock) => (
          <LinearGradient
            key={clock.city}
            colors={theme === 'dark' ? ['rgba(18,21,34,0.92)', 'rgba(12,14,25,0.92)'] : ['#ffffff', '#f8fafc']}
            className="mb-3 overflow-hidden rounded-2xl border px-4 py-4"
            style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df' }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Ionicons name="location-outline" size={14} color={theme === 'dark' ? '#a78bfa' : '#6d28d9'} />
                <View>
                  <Text className="font-dmMedium text-[15px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#111827' }}>{clock.city}</Text>
                  <Text className="mt-0.5 font-dm text-[11px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{clock.country}</Text>
                </View>
              </View>

              <View>
                <Text className="text-right font-syneExtra text-[21px]" style={{ color: theme === 'dark' ? '#a78bfa' : '#5b21b6' }}>{clock.time}</Text>
                <Text className="mt-0.5 text-right font-dm text-[11px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{clock.diff}</Text>
              </View>
            </View>

            <View className="mt-2 self-start rounded-full px-2 py-1" style={{ backgroundColor: clock.dayPhase === 'DAY' ? 'rgba(16,185,129,0.18)' : (theme === 'dark' ? 'rgba(124,92,252,0.18)' : 'rgba(109,40,217,0.10)') }}>
              <Text className="font-dmMedium text-[10px]" style={{ color: clock.dayPhase === 'DAY' ? '#10b981' : (theme === 'dark' ? '#a78bfa' : '#6d28d9') }}>{clock.dayPhase}</Text>
            </View>
          </LinearGradient>
        ))}
      </ScrollView>
    </View>
  );
};
