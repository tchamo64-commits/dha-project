import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, Chip } from '@/components/ui/Chip';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { generateAdvice, getLatestAdvice } from '@/services/advice.service';
import { INCOME_TIER_LABEL } from '@/constants/locations';
import { spacing } from '@/constants/theme';
import type { AdviceBundle } from '@/types';

export default function AdviceScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { health, isPremium } = useAuth();

  const [advice, setAdvice] = useState<AdviceBundle | null>(null);
  const [tab, setTab] = useState<'food' | 'exercise'>('food');
  const [loading, setLoading] = useState(false);
  const [generatedAt, setGeneratedAt] = useState<number | null>(null);

  useEffect(() => {
    if (!health) return;
    void getLatestAdvice(health.userId).then((cached) => {
      if (cached) setAdvice(cached);
    });
  }, [health]);

  const regenerate = useCallback(async () => {
    if (!health) return;
    setLoading(true);
    try {
      const bundle = await generateAdvice(health, isPremium);
      setAdvice(bundle);
      setGeneratedAt(Date.now());
    } finally {
      setLoading(false);
    }
  }, [health, isPremium]);

  if (!health) {
    return (
      <Screen>
        <AppText variant="h1" style={{ marginTop: spacing.xl }}>
          Advice
        </AppText>
        <EmptyState
          icon="nutrition-outline"
          title="We need your metrics first"
          message="Add your age, height, weight, region and budget so we can tailor food and exercise advice."
          actionLabel="Complete my profile"
          onAction={() => router.push('/onboarding/health')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="h1">My advice</AppText>
          <AppText variant="caption" tone="muted">
            {health.bmiClassification} · {INCOME_TIER_LABEL[health.incomeLevel.tier]} budget · {health.location.region}
          </AppText>
        </View>
        <Button
          label="Refresh"
          icon="refresh"
          variant="outline"
          size="sm"
          fullWidth={false}
          loading={loading}
          onPress={regenerate}
        />
      </View>

      {!advice ? (
        <EmptyState
          icon="sparkles-outline"
          title="No advice generated yet"
          message="Tap refresh to build a plan from your latest health data."
          actionLabel="Generate advice"
          onAction={regenerate}
        />
      ) : (
        <>
          <Card accentColor={colors.primary}>
            <AppText variant="h3">{advice.headline}</AppText>
            <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
              {advice.summary}
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.md }}>
              <Badge label={`BMI ${advice.bmi}`} tone="neutral" style={{ marginRight: spacing.sm }} />
              <Badge
                label={advice.aiGenerated ? 'AI generated' : 'Rule-based'}
                tone="accent"
                style={{ marginRight: spacing.sm }}
              />
              {advice.premiumLocked ? <Badge label="Free plan" tone="neutral" /> : <Badge label="Premium plan" tone="secondary" />}
            </View>
          </Card>

          <SegmentedControl
            options={[
              { value: 'food', label: 'Feeding' },
              { value: 'exercise', label: 'Exercise' },
            ]}
            value={tab}
            onChange={setTab}
            style={{ marginTop: spacing.lg }}
          />

          {tab === 'food' ? (
            <>
              <Card style={{ marginTop: spacing.md }}>
                <AppText variant="h3">What to eat</AppText>
                <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
                  {advice.feedingAdvice.map((line, index) => (
                    <View key={`${index}-${line.slice(0, 12)}`} style={styles.bulletRow}>
                      <Ionicons name="checkmark-circle" size={15} color={colors.primary} style={{ marginTop: 2 }} />
                      <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }}>
                        {line}
                      </AppText>
                    </View>
                  ))}
                </View>
              </Card>

              <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
                Affordable foods for you
              </AppText>
              {advice.foodSuggestions.map((food) => (
                <Card key={food.id} style={{ marginBottom: spacing.sm }} padded>
                  <View style={styles.foodRow}>
                    <View style={[styles.foodIcon, { backgroundColor: colors.accentSoft }]}>
                      <Ionicons name="leaf-outline" size={16} color={colors.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyStrong">{food.localName ?? food.name}</AppText>
                      {food.localName ? (
                        <AppText variant="small" tone="muted">
                          {food.name}
                        </AppText>
                      ) : null}
                    </View>
                    <Badge
                      label={food.costTier === 1 ? 'Budget' : food.costTier === 2 ? 'Moderate' : 'Premium'}
                      tone={food.costTier === 1 ? 'primary' : food.costTier === 2 ? 'accent' : 'secondary'}
                    />
                  </View>
                </Card>
              ))}
            </>
          ) : (
            <>
              <Card style={{ marginTop: spacing.md }}>
                <AppText variant="h3">How to move</AppText>
                <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
                  {advice.exerciseAdvice.map((line, index) => (
                    <View key={`${index}-${line.slice(0, 12)}`} style={styles.bulletRow}>
                      <Ionicons name="checkmark-circle" size={15} color={colors.secondary} style={{ marginTop: 2 }} />
                      <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }}>
                        {line}
                      </AppText>
                    </View>
                  ))}
                </View>
              </Card>

              <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
                Sessions matched to you
              </AppText>
              {advice.exerciseSuggestions.map((exercise) => (
                <Card key={exercise.id} style={{ marginBottom: spacing.sm }}>
                  <View style={styles.foodRow}>
                    <View style={[styles.foodIcon, { backgroundColor: colors.secondarySoft }]}>
                      <Ionicons name="walk-outline" size={16} color={colors.secondary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyStrong">{exercise.name}</AppText>
                      <AppText variant="small" tone="muted">
                        {exercise.durationMinutes} min · {exercise.intensityLevel} intensity
                      </AppText>
                    </View>
                  </View>
                </Card>
              ))}
            </>
          )}

          <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
            7-day plan
          </AppText>
          {advice.weeklyPlan ? (
            advice.weeklyPlan.map((day) => (
              <Card key={day.day} style={{ marginBottom: spacing.sm }}>
                <View style={styles.dayHeader}>
                  <AppText variant="bodyStrong">{day.day}</AppText>
                  <Chip label={day.activity} tone="secondary" size="sm" />
                </View>
                <View style={{ marginTop: spacing.sm, gap: 3 }}>
                  <AppText variant="small" tone="muted">
                    Breakfast · {day.breakfast}
                  </AppText>
                  <AppText variant="small" tone="muted">
                    Lunch · {day.lunch}
                  </AppText>
                  <AppText variant="small" tone="muted">
                    Dinner · {day.dinner}
                  </AppText>
                  {day.snack ? (
                    <AppText variant="small" tone="muted">
                      Snack · {day.snack}
                    </AppText>
                  ) : null}
                </View>
              </Card>
            ))
          ) : (
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="lock-closed" size={18} color={colors.secondary} />
                <AppText variant="bodyStrong" style={{ marginLeft: spacing.sm }}>
                  Premium feature
                </AppText>
              </View>
              <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
                Your 7-day meal plan, built from foods in {health.location.region} within your budget, is
                available on Premium.
              </AppText>
              <Button
                label="Unlock plans"
                variant="secondary"
                size="sm"
                onPress={() => router.push('/subscription')}
                style={{ marginTop: spacing.md }}
              />
            </Card>
          )}

          <View style={{ marginTop: spacing.lg }}>
            {advice.warnings.map((warning, index) => (
              <InlineAlert
                key={index}
                tone={index === 0 ? 'warning' : 'info'}
                message={warning}
                style={{ marginBottom: spacing.sm }}
              />
            ))}
          </View>

          {generatedAt ? (
            <AppText variant="small" tone="muted" center style={{ marginTop: spacing.md }}>
              Regenerated just now from your latest data.
            </AppText>
          ) : null}
        </>
      )}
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
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start' },
  foodRow: { flexDirection: 'row', alignItems: 'center' },
  foodIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
