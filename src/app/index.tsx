import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/constants/theme';

/**
 * Entry gate.
 * Splash → welcome/onboarding/tabs depending on session state (Appendix B flow).
 */
export default function IndexScreen() {
  const { initializing, user, profile, pendingTwoFactor } = useAuth();
  const { colors } = useAppTheme();

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
        <AppText variant="caption" tone="muted" style={{ marginTop: spacing.md }}>
          Loading your health profile…
        </AppText>
      </View>
    );
  }

  if (pendingTwoFactor) return <Redirect href="/(auth)/verify-2fa" />;
  if (!user) return <Redirect href="/(auth)/welcome" />;
  if (!profile?.onboardingComplete) return <Redirect href="/onboarding/health" />;
  return <Redirect href="/(tabs)" />;
}
