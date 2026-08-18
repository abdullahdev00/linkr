import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';
import { useAppStore } from '../store/useAppStore';
import { ErrorBoundary } from '../components/ErrorBoundary';
import '../global.css';

try {
  configureReanimatedLogger({
    level: ReanimatedLogLevel.warn,
    strict: false,
  });
} catch {
  // Ignored
}

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const initializeStorage = useAppStore((state) => state.initializeStorage);
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    // Hydrate local storage data on startup
    initializeStorage();

    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <ErrorBoundary>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F5F5FA' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="sender/home" />
        <Stack.Screen name="sender/qr-display" />
        <Stack.Screen name="receiver/home" />
        <Stack.Screen name="receiver/qr-scan" />
        <Stack.Screen name="settings" />
      </Stack>
    </ErrorBoundary>
  );
}
