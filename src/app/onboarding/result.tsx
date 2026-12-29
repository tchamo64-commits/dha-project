import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { BmiGauge } from '@/components/health/BmiGauge';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { getLatestAdvice } from '@/services/advice.service';
import { BMI_CATEGORY_INFO, healthyWeightRange } from '@/utils/bmi';
import type { AdviceBundle } from '@/types';
import { spacing } from '@/constants/theme';

export default function OnboardingResultScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { health, isPremium, profile } = useAuth();
  const [advice, setAdvice] = useState<AdviceBundle | null>(null);

  useEffect(() => {
    if (!health) return;
    void getLatestAdvice(health.userId).then(setAdvice);
  }, [health]);

  if (!health) {
    return (
      <Screen>
        <AppText variant="h2">No health data yet</AppText>
        <Button label="Start over" onPress={() => router.replace('/onboarding/health')} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const info = BMI_CATEGORY_INFO[health.bmiClassification];
  const range = healthyWeightRange(health.height);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', paddingTop: spacing.lg }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 18,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing.md,
          }}
        >
          <Ionicons name="checkmark" size={26} color={colors.primary} />
        </View>
        <AppText variant="h1" center>
          All set{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}!
        </AppText>
        <AppText variant="body" tone="muted" center style={{ marginTop: spacing.xs }}>
          Here is where you stand today.
        </AppText>
      </View>

      <Card surface padded style={{ marginTop: spacing.xl, alignItems: 'center' }}>
        <BmiGauge bmi={health.bmi} category={health.bmiClassification} />
        <AppText variant="caption" tone="muted" center style={{ marginTop: spacing.md }}>
          {info.description}
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md }}>
          <View style={{ alignItems: 'center' }}>
            <AppText variant="small" tone="muted">
              Healthy weight
            </AppText>
            <AppText variant="metricSmall">
              {range.min}–{range.max} kg
            </AppText>
          </View>
          <View style={{ alignItems: 'center' }}>
            <AppText variant="small" tone="muted">
              Budget tier
            </AppText>
            <Badge
              label={health.incomeLevel.tier === 'low' ? 'Budget' : health.incomeLevel.tier === 'medium' ? 'Moderate' : 'Comfortable'}
              tone="accent"
            />
          </View>
        </View>
      </Card>

      {advice ? (
        <Card style={{ marginTop: spacing.md }}>
          <AppText variant="h3">{advice.headline}</AppText>
          <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
            {advice.feedingAdvice.slice(0, 2).map((line) => (
              <View key={line} style={{ flexDirection: 'row' }}>
                <Ionicons name="nutrition-outline" size={15} color={colors.accent} style={{ marginTop: 3 }} />
                <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }}>
                  {line}
                </AppText>
              </View>
            ))}
            {advice.exerciseAdvice.slice(0, 1).map((line) => (
              <View key={line} style={{ flexDirection: 'row' }}>
                <Ionicons name="walk-outline" size={15} color={colors.secondary} style={{ marginTop: 3 }} />
                <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }}>
                  {line}
                </AppText>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {!isPremium ? (
        <Card style={{ marginTop: spacing.md, borderColor: colors.secondary + '55' }} accentColor={colors.secondary}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="bodyStrong">Unlock your full weekly plan</AppText>
            <Badge label="Premium" tone="secondary" />
          </View>
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
            7-day meals, complete exercise programme and BMI trend insights.
          </AppText>
          <Button
            label="See plans"
            variant="secondary"
            size="sm"
            onPress={() => router.push('/subscription')}
            style={{ marginTop: spacing.md }}
          />
        </Card>
      ) : null}

      <Button
        label="Go to my dashboard"
        icon="arrow-forward"
        iconPosition="right"
        onPress={() => router.replace('/(tabs)')}
        style={{ marginTop: spacing.xl }}
      />
    </Screen>
  );
}
