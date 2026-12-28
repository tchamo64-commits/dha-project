import React, { useCallback, useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useAppTheme } from '@/context/ThemeContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { SplashSequence } from '@/components/brand/SplashSequence';
import { markWelcomeRevealPending } from '@/components/brand/splashState';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigator() {
  const { colors, isDark } = useAppTheme();
  const { initializing } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  // The native splash image (assets/dha-splash-blue-*.png) is pixel-identical
  // to frame 0 of SplashSequence, so hiding it has no visible jump.
  useEffect(() => {
    if (!initializing && showSplash) {
      const timer = setTimeout(() => {
        void SplashScreen.hideAsync().catch(() => undefined);
      }, 16);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [initializing, showSplash]);

  // Safety fallback: never leave the native splash stuck if auth init stalls (e.g. Android Expo Go).
  useEffect(() => {
    const fallback = setTimeout(() => {
      void SplashScreen.hideAsync().catch(() => undefined);
    }, 1500);
    return () => clearTimeout(fallback);
  }, []);

  const handleSplashDone = useCallback(() => {
    markWelcomeRevealPending();
    setShowSplash(false);
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="subscription" options={{ presentation: 'modal' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      {showSplash ? <SplashSequence onDone={handleSplashDone} /> : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
