import './global.css';

import { DMSans_400Regular, DMSans_500Medium, useFonts as useDMSans } from '@expo-google-fonts/dm-sans';
import { Inter_500Medium, Inter_700Bold, Inter_800ExtraBold, useFonts as useInter } from '@expo-google-fonts/inter';
import {
  PlayfairDisplay_500Medium,
  PlayfairDisplay_700Bold,
  PlayfairDisplay_800ExtraBold,
  useFonts as usePlayfair,
} from '@expo-google-fonts/playfair-display';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { initializeAudio } from './src/core/audio/soundManager';
import { initializeNotifications } from './src/core/notifications/alarmNotifications';
import { AppView } from './src/views/AppView';

export default function App() {
  const [interLoaded] = useInter({
    Inter_500Medium,
    Inter_700Bold,
    Inter_800ExtraBold,
  });
  const [playfairLoaded] = usePlayfair({
    PlayfairDisplay_500Medium,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_800ExtraBold,
  });
  const [dmLoaded] = useDMSans({ DMSans_400Regular, DMSans_500Medium });

  useEffect(() => {
    initializeNotifications().catch(() => {
      // Notifications are optional in development; UI remains functional.
    });
    initializeAudio().catch(() => {
      // Audio is optional; UI remains functional.
    });
  }, []);

  if (!interLoaded || !playfairLoaded || !dmLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <Text className="font-dm text-sub">Loading Alarm App...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <SafeAreaView className="flex-1 bg-bg">
            <StatusBar style="light" />
            <AppView />
          </SafeAreaView>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
