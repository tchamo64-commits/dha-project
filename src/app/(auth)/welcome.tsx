import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { spacing, radius } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { appConfig } from '@/constants/env';
import { useAuth } from '@/context/AuthContext';

const PILLARS = [
  {
    icon: 'pulse-outline' as const,
    title: 'Know your numbers',
    body: 'Instant BMI with the WHO classification, stored safely in your profile.',
    color: 'primary' as const,
  },
  {
    icon: 'restaurant-outline' as const,
    title: 'Eat what you can afford',
    body: 'Local food suggestions filtered by your region and monthly budget.',
    color: 'accent' as const,
  },
  {
    icon: 'walk-outline' as const,
    title: 'Move within your limits',
    body: 'Exercises matched to your BMI, age, health history and resources.',
    color: 'secondary' as const,
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { dataMode } = useAuth();

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <View style={[styles.logo, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="leaf" size={30} color={colors.primary} />
        </View>
        <Badge label={dataMode === 'demo' ? 'Demo mode' : 'Connected to Firebase'} tone="neutral" style={styles.badge} />
        <AppText variant="display" center style={styles.title}>
          Daily Health{'\n'}Assistant
        </AppText>
        <AppText variant="body" tone="muted" center style={styles.subtitle}>
          Your daily guide to BMI, affordable nutrition and realistic exercise — built for life in Cameroon.
        </AppText>
      </View>

      <View style={styles.pillars}>
        {PILLARS.map((pillar) => (
          <View
            key={pillar.title}
            style={[styles.pillar, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View
              style={[
                styles.pillarIcon,
                {
                  backgroundColor:
                    pillar.color === 'primary'
                      ? colors.primarySoft
                      : pillar.color === 'accent'
                        ? colors.accentSoft
                        : colors.secondarySoft,
                },
              ]}
            >
              <Ionicons
                name={pillar.icon}
                size={18}
                color={
                  pillar.color === 'primary'
                    ? colors.primary
                    : pillar.color === 'accent'
                      ? colors.accent
                      : colors.secondary
                }
              />
            </View>
            <View style={styles.pillarText}>
              <AppText variant="bodyStrong">{pillar.title}</AppText>
              <AppText variant="small" tone="muted">
                {pillar.body}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Button label="Create my account" icon="person-add-outline" onPress={() => router.push('/(auth)/register')} />
        <Button
          label="I already have an account"
          variant="outline"
          onPress={() => router.push('/(auth)/login')}
          style={styles.secondaryAction}
        />
        <AppText variant="small" tone="muted" center style={styles.disclaimer}>
          {appConfig.disclaimer}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: spacing.xl },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  badge: { marginBottom: spacing.md },
  title: { marginBottom: spacing.sm },
  subtitle: { maxWidth: 320 },
  pillars: { marginTop: spacing.xl, gap: spacing.md },
  pillar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
  pillarIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  pillarText: { flex: 1, gap: 2 },
  actions: { marginTop: spacing.xl },
  secondaryAction: { marginTop: spacing.sm },
  disclaimer: { marginTop: spacing.lg, lineHeight: 15 },
});
