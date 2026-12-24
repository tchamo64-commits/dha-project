import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Chip } from '@/components/ui/Chip';
import { useOnboarding } from './_layout';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { validateAge, validateHeight, validateWeight } from '@/utils/validation';
import { BMI_CATEGORY_INFO, calculateBmi, classifyBmi, healthyWeightRange } from '@/utils/bmi';
import { BMI_COLORS, spacing } from '@/constants/theme';

/** FR-006 .. FR-010: age, height, weight + live BMI preview. */
export default function HealthStep() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const { draft, update } = useOnboarding();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEdit = params.mode === 'edit';

  const [errors, setErrors] = useState<Record<string, string>>({});

  const bmi = useMemo(() => {
    const weight = Number(draft.weight);
    const height = Number(draft.height);
    if (!weight || !height) return null;
    if (validateWeight(weight) || validateHeight(height)) return null;
    return calculateBmi(weight, height);
  }, [draft.weight, draft.height]);

  const category = bmi ? classifyBmi(bmi) : null;
  const range = Number(draft.height) >= 50 ? healthyWeightRange(Number(draft.height)) : null;

  const next = () => {
    const nextErrors: Record<string, string> = {};
    const ageError = validateAge(draft.age);
    const heightError = validateHeight(draft.height);
    const weightError = validateWeight(draft.weight);
    if (ageError) nextErrors.age = ageError;
    if (heightError) nextErrors.height = heightError;
    if (weightError) nextErrors.weight = weightError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    router.push({ pathname: '/onboarding/medical', params: { mode: isEdit ? 'edit' : 'new' } });
  };

  if (!user) return null;

  return (
    <Screen>
      <ScreenHeader
        title={isEdit ? 'Edit health data' : 'Your body metrics'}
        subtitle="Used only to compute your BMI and personalise advice"
        showBack={!isEdit}
      />
      <StepIndicator steps={3} current={1} labels={['Metrics', 'Medical history', 'Location & budget']} />

      <Input
        label="Age"
        value={draft.age}
        onChangeText={(value) => update({ age: value.replace(/[^0-9]/g, '').slice(0, 3) })}
        placeholder="e.g. 28"
        keyboardType="number-pad"
        suffix="years"
        error={errors.age}
        hint="DHA is designed for adults 18 and over."
        maxLength={3}
      />
      <Input
        label="Height"
        value={draft.height}
        onChangeText={(value) => update({ height: value.replace(/[^0-9.]/g, '').slice(0, 5) })}
        placeholder="e.g. 172"
        keyboardType="decimal-pad"
        suffix="cm"
        error={errors.height}
        maxLength={5}
      />
      <Input
        label="Weight"
        value={draft.weight}
        onChangeText={(value) => update({ weight: value.replace(/[^0-9.]/g, '').slice(0, 5) })}
        placeholder="e.g. 68.5"
        keyboardType="decimal-pad"
        suffix="kg"
        error={errors.weight}
        maxLength={5}
      />

      <AppText variant="caption" tone="muted" style={{ marginBottom: spacing.sm }}>
        Your goal
      </AppText>
      <SegmentedControl
        options={[
          { value: 'lose', label: 'Lose weight' },
          { value: 'maintain', label: 'Maintain' },
          { value: 'gain', label: 'Gain weight' },
        ]}
        value={draft.goal}
        onChange={(value) => update({ goal: value as 'lose' | 'maintain' | 'gain' })}
        style={{ marginBottom: spacing.lg }}
      />

      <AppText variant="caption" tone="muted" style={{ marginBottom: spacing.sm }}>
        How active are you on a normal day?
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {[
          { value: 'sedentary', label: 'Mostly sitting' },
          { value: 'light', label: 'Light activity' },
          { value: 'moderate', label: 'Moderately active' },
          { value: 'high', label: 'Very active' },
        ].map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={draft.activityLevel === option.value}
            onPress={() => update({ activityLevel: option.value as typeof draft.activityLevel })}
            tone="accent"
          />
        ))}
      </View>

      {bmi && category ? (
        <Card style={{ marginTop: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" tone="muted">
                Live BMI preview
              </AppText>
              <AppText variant="metric" style={{ color: BMI_COLORS[category].light }}>
                {bmi.toFixed(1)}
              </AppText>
              <AppText variant="bodyStrong" style={{ marginTop: 2 }}>
                {BMI_CATEGORY_INFO[category].label}
              </AppText>
              <AppText variant="small" tone="muted">
                {BMI_CATEGORY_INFO[category].range}
              </AppText>
            </View>
            <Ionicons name="analytics-outline" size={38} color={colors.primary} />
          </View>
          {range ? (
            <AppText variant="small" tone="muted" style={{ marginTop: spacing.sm }}>
              Healthy weight for your height: {range.min}–{range.max} kg
            </AppText>
          ) : null}
        </Card>
      ) : null}

      <Button
        label={isEdit ? 'Save and continue' : 'Continue'}
        icon="arrow-forward"
        iconPosition="right"
        onPress={next}
        style={{ marginTop: spacing.xl }}
      />
    </Screen>
  );
}
