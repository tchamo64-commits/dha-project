import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Chip, Badge } from '@/components/ui/Chip';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { useOnboarding } from './_layout';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import {
  CAMEROON_REGIONS,
  CURRENCIES,
  INCOME_TIER_HELP,
  INCOME_TIER_LABEL,
  incomeTier,
} from '@/constants/locations';
import { validateIncome } from '@/utils/validation';
import { calculateBmi, classifyBmi } from '@/utils/bmi';
import { addBmiRecord, saveHealthData } from '@/services/health.service';
import { setOnboardingComplete } from '@/services/user.service';
import { generateAdvice } from '@/services/advice.service';
import { logError, toUserMessage } from '@/utils/errors';
import { radius, spacing } from '@/constants/theme';
import type { CameroonRegion, CurrencyCode, HealthData } from '@/types';

/** FR-014 .. FR-017: region + monthly income drive affordability filtering. */
export default function LocationStep() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, setHealth, isPremium, refresh } = useAuth();
  const { draft, update } = useOnboarding();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEdit = params.mode === 'edit';

  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const tier = draft.income ? incomeTier(Number(draft.income) || 0, draft.currency) : null;

  const finish = async () => {
    if (!user) return;
    if (!draft.region) {
      setError('Select the region you live in so we can suggest food you can actually buy.');
      return;
    }
    const incomeError = validateIncome(draft.income);
    if (incomeError) {
      setFieldError(incomeError);
      return;
    }
    setError(null);
    setFieldError(null);
    setSaving(true);
    try {
      const age = Number(draft.age);
      const height = Number(draft.height);
      const weight = Number(draft.weight);
      const bmi = calculateBmi(weight, height);

      const health: HealthData = {
        userId: user.uid,
        age,
        height,
        weight,
        bmi,
        bmiClassification: classifyBmi(bmi),
        medicalHistory: {
          conditions: draft.conditions,
          customConditions: draft.customConditions,
          // Firestore rejects `undefined` field values — omit empty optional keys.
          ...(draft.familyHistory.trim() ? { familyHistory: draft.familyHistory.trim() } : {}),
        },
        incomeLevel: {
          amount: Number(draft.income),
          currency: draft.currency,
          tier: incomeTier(Number(draft.income), draft.currency),
          period: 'month',
        },
        location: {
          region: draft.region,
          ...(draft.city.trim() ? { city: draft.city.trim() } : {}),
          coordinates: null,
        },
        goal: draft.goal,
        activityLevel: draft.activityLevel,
        lastUpdated: Date.now(),
      };

      await saveHealthData(health);
      await addBmiRecord({
        userId: user.uid,
        bmi: health.bmi,
        weight: health.weight,
        height: health.height,
        bmiClassification: health.bmiClassification,
        recordedAt: Date.now(),
      });
      await setOnboardingComplete(user.uid);
      setHealth(health);
      await generateAdvice(health, isPremium);
      await refresh();

      if (isEdit) {
        router.replace('/(tabs)/profile');
      } else {
        router.replace('/onboarding/result');
      }
    } catch (err) {
      logError('onboarding.finish', err);
      setError(toUserMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader
        title="Location & budget"
        subtitle="So we only suggest food you can actually afford"
        showBack={!isEdit}
        onBack={() => router.back()}
      />
      <StepIndicator steps={3} current={3} labels={['Metrics', 'Medical history', 'Location & budget']} />

      {error ? <InlineAlert tone="error" message={error} /> : null}

      <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
        Which region do you live in?
      </AppText>
      <View style={styles.regionGrid}>
        {CAMEROON_REGIONS.map((region) => {
          const selected = draft.region === region.id;
          return (
            <Pressable
              key={region.id}
              onPress={() => update({ region: region.id as CameroonRegion })}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.regionTile,
                {
                  backgroundColor: selected ? colors.primarySoft : colors.card,
                  borderColor: selected ? colors.primary : colors.border,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <AppText variant="caption" style={{ color: selected ? colors.primary : colors.text, fontWeight: '600' }}>
                {region.id}
              </AppText>
              <AppText variant="small" tone="muted">
                {region.capital}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {draft.region ? (
        <Card style={{ marginTop: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name="location" size={16} color={colors.primary} style={{ marginTop: 2 }} />
            <AppText variant="small" tone="muted" style={{ flex: 1, marginLeft: spacing.sm }}>
              {CAMEROON_REGIONS.find((r) => r.id === draft.region)?.marketNote}
            </AppText>
          </View>
        </Card>
      ) : null}

      <View style={{ marginTop: spacing.lg }}>
        <Input
          label="City / town (optional)"
          value={draft.city}
          onChangeText={(value) => update({ city: value })}
          placeholder="e.g. Bafoussam"
          autoCapitalize="words"
          icon="business-outline"
        />
      </View>

      <AppText variant="h3" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
        Monthly income or allowance
      </AppText>
      <AppText variant="small" tone="muted" style={{ marginBottom: spacing.md }}>
        Used only to filter food suggestions — never shared with anyone.
      </AppText>

      <AppText variant="caption" tone="muted" style={{ marginBottom: spacing.sm }}>
        Currency
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {CURRENCIES.map((currency) => (
          <Chip
            key={currency.code}
            label={currency.code}
            selected={draft.currency === currency.code}
            onPress={() => update({ currency: currency.code as CurrencyCode })}
            tone="accent"
          />
        ))}
      </View>

      <Input
        label="Amount per month"
        value={draft.income}
        onChangeText={(value) => update({ income: value.replace(/[^0-9.]/g, '').slice(0, 9) })}
        placeholder="e.g. 75000"
        keyboardType="decimal-pad"
        suffix={draft.currency}
        error={fieldError}
        icon="cash-outline"
      />

      {tier ? (
        <Card style={{ marginTop: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="caption" tone="muted">
              Affordability tier
            </AppText>
            <Badge
              label={INCOME_TIER_LABEL[tier]}
              tone={tier === 'low' ? 'accent' : tier === 'medium' ? 'primary' : 'secondary'}
            />
          </View>
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.sm }}>
            {INCOME_TIER_HELP[tier]}
          </AppText>
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
            We will never suggest food above this level (FR-017).
          </AppText>
        </Card>
      ) : null}

      <Button
        label={isEdit ? 'Save my data' : 'Finish and see my advice'}
        icon="checkmark-circle-outline"
        onPress={finish}
        loading={saving}
        style={{ marginTop: spacing.xl }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  regionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  regionTile: {
    width: '48%',
    borderRadius: radius.md,
    borderWidth: 1.2,
    padding: spacing.md,
    gap: 2,
  },
});
