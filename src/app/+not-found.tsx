import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/context/ThemeContext';
import { spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl }}>
        <Ionicons name="compass-outline" size={48} color={colors.primary} />
        <AppText variant="h1" center style={{ marginTop: spacing.lg }}>
          Screen not found
        </AppText>
        <AppText variant="body" tone="muted" center style={{ marginTop: spacing.sm }}>
          That link does not exist in the app. Let's get you back on track.
        </AppText>
        <Button label="Go home" onPress={() => router.replace('/')} style={{ marginTop: spacing.xl }} />
      </View>
    </Screen>
  );
}
