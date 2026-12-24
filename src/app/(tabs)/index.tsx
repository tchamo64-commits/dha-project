import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { BmiGauge } from '@/components/health/BmiGauge';
import { MetricTile } from '@/components/health/MetricTile';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { getLatestAdvice, generateAdvice } from '@/services/advice.service';
import { BMI_CATEGORY_INFO, healthyWeightRange, weightToHealthyRange } from '@/utils/bmi';
import { INCOME_TIER_LABEL } from '@/constants/locations';
import { formatRelative } from '@/utils/format';
import type { AdviceBundle } from '@/types';
import { spacing } from '@/constants/theme';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function TodayScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, profile, health, isPremium, refresh } = useAuth();
  const [advice, setAdvice] = useState<AdviceBundle | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!health) return;
    void getLatestAdvice(health.userId).then(setAdvice);
  }, [health]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
      if (health) {
        const bundle = await generateAdvice(health, isPremium);
        setAdvice(bundle);
      }
    } finally {
      setRefreshing(false);
    }
  }, [health, isPremium, refresh]);

  if (!health) {
    return (
      <Screen>
        <AppText variant="h1" style={{ marginTop: spacing.xl }}>
          Welcome{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}
        </AppText>
        <EmptyState
          icon="clipboard-outline"
          title="No health data yet"
          message="Add your age, height and weight to get your BMI and personalised advice."
          actionLabel="Add my data"
          onAction={() => router.push('/onboarding/health')}
        />
      </Screen>
    );
  }

  const info = BMI_CATEGORY_INFO[health.bmiClassification];
  const range = healthyWeightRange(health.height);
  const delta = weightToHealthyRange(health.weight, health.height);

  return (
    <Screen
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="caption" tone="muted">
            {greeting()}
          </AppText>
          <AppText variant="h1">{profile?.name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'there'}</AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {isPremium ? <Badge label="Premium" tone="secondary" icon="star" /> : null}
          <IconButton
            icon="settings-outline"
            onPress={() => router.push('/settings')}
            accessibilityLabel="Open settings"
          />
        </View>
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <BmiGauge bmi={health.bmi} category={health.bmiClassification} />
        <AppText variant="small" tone="muted" center style={{ marginTop: spacing.md, paddingHorizontal: spacing.md }}>
          {info.description}
        </AppText>
        <View style={styles.rangeRow}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <AppText variant="small" tone="muted">
              Healthy range
            </AppText>
            <AppText variant="bodyStrong">
              {range.min}–{range.max} kg
            </AppText>
          </View>
          <View style={[styles.rangeDivider, { backgroundColor: colors.border }]} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <AppText variant="small" tone="muted">
              {delta.direction === 'maintain' ? 'Status' : delta.direction === 'lose' ? 'To lose' : 'To gain'}
            </AppText>
            <AppText variant="bodyStrong">
              {delta.direction === 'maintain' ? 'On target' : `${delta.deltaKg} kg`}
            </AppText>
          </View>
        </View>
      </Card>

      <View style={styles.tilesRow}>
        <MetricTile label="Weight" value={`${health.weight}`} unit="kg" icon="barbell-outline" color={colors.secondary} />
        <MetricTile label="Height" value={`${health.height}`} unit="cm" icon="resize-outline" color={colors.accent} />
        <MetricTile
          label="Budget"
          value={INCOME_TIER_LABEL[health.incomeLevel.tier]}
          icon="wallet-outline"
          color={colors.primary}
        />
      </View>

      <View style={styles.actionsRow}>
        <View style={{ flex: 1 }}>
          <Button
            label="Log weight"
            icon="add-circle-outline"
            variant="outline"
            onPress={() => router.push('/log-weight')}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="My advice" icon="nutrition-outline" onPress={() => router.push('/(tabs)/advice')} />
        </View>
      </View>

      {advice ? (
        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" tone="muted">
                Today's plan
              </AppText>
              <AppText variant="h3">{advice.headline}</AppText>
            </View>
            <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
          </View>

          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            {advice.feedingAdvice.slice(0, 2).map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Ionicons name="nutrition" size={14} color={colors.accent} style={{ marginTop: 3 }} />
                <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }} numberOfLines={3}>
                  {line}
                </AppText>
              </View>
            ))}
            {advice.exerciseAdvice.slice(0, 1).map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Ionicons name="walk" size={14} color={colors.secondary} style={{ marginTop: 3 }} />
                <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }} numberOfLines={2}>
                  {line}
                </AppText>
              </View>
            ))}
          </View>

          <Button
            label="See full advice"
            variant="ghost"
            size="sm"
            icon="arrow-forward"
            iconPosition="right"
            onPress={() => router.push('/(tabs)/advice')}
            style={{ marginTop: spacing.md, alignSelf: 'flex-start' }}
          />
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
            {health.location.region} · updated {formatRelative(health.lastUpdated)}
          </AppText>
        </Card>
      ) : null}

      {!isPremium ? (
        <Card style={{ marginTop: spacing.lg }} accentColor={colors.secondary} onPress={() => router.push('/subscription')}>
          <View style={styles.cardHeader}>
            <Badge label="Premium" tone="secondary" icon="star" />
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
          <AppText variant="h3" style={{ marginTop: spacing.sm }}>
            Get your 7-day affordable meal plan
          </AppText>
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
            Plus a complete exercise programme, unlimited BMI history and report export.
          </AppText>
        </Card>
      ) : null}

      <AppText variant="small" tone="muted" center style={{ marginTop: spacing.xl, paddingHorizontal: spacing.md }}>
        DHA offers general guidance based on WHO standards — not a medical diagnosis.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  rangeRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg, alignSelf: 'stretch' },
  rangeDivider: { width: 1, height: 30 },
  tilesRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start' },
});
