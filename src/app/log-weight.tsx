import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { addBmiRecord, saveHealthData } from '@/services/health.service';
import { generateAdvice } from '@/services/advice.service';
import { calculateBmi, classifyBmi } from '@/utils/bmi';
import { validateWeight } from '@/utils/validation';
import { toUserMessage } from '@/utils/errors';
import { spacing } from '@/constants/theme';

/** FR-007 / FR-027: quick weight log that refreshes BMI, trend and advice. */
export default function LogWeightScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { health, isPremium, setHealth } = useAuth();

  const [weight, setWeight] = useState(health ? String(health.weight) : '');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const preview = health && weight ? calculateBmi(Number(weight), health.height) : null;

  const save = async () => {
    if (!health) return;
    const validation = validateWeight(weight);
    if (validation) {
      setFieldError(validation);
      return;
    }
    setFieldError(null);
    setError(null);
    setSaving(true);
    try {
      const bmi = calculateBmi(Number(weight), health.height);
      const updated = {
        ...health,
        weight: Number(weight),
        bmi,
        bmiClassification: classifyBmi(bmi),
        lastUpdated: Date.now(),
      };
      await saveHealthData(updated);
      await addBmiRecord({
        userId: health.userId,
        bmi,
        weight: updated.weight,
        height: health.height,
        bmiClassification: updated.bmiClassification,
        recordedAt: Date.now(),
      });
      await generateAdvice(updated, isPremium);
      setHealth(updated);
      router.back();
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!health) {
    return (
      <Screen>
        <ScreenHeader title="Log weight" />
        <AppText variant="body" tone="muted">
          Add your height and age first so we can compute your BMI.
        </AppText>
        <Button label="Complete my profile" onPress={() => router.replace('/onboarding/health')} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Log your weight" subtitle="A new BMI entry is saved with each log" />

      {error ? <InlineAlert tone="error" message={error} /> : null}

      <Input
        label="Current weight"
        value={weight}
        onChangeText={(value) => setWeight(value.replace(/[^0-9.]/g, '').slice(0, 5))}
        placeholder="e.g. 68.5"
        keyboardType="decimal-pad"
        suffix="kg"
        icon="scale-outline"
        error={fieldError}
        returnKeyType="done"
        onSubmitEditing={save}
      />

      {preview ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <AppText variant="caption" tone="muted">
                New BMI
              </AppText>
              <AppText variant="metric">{preview.toFixed(1)}</AppText>
              <Chip label={classifyBmi(preview)} tone="primary" size="sm" selected />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <AppText variant="caption" tone="muted">
                Previous
              </AppText>
              <AppText variant="h2" tone="muted">
                {health.bmi.toFixed(1)}
              </AppText>
              <AppText variant="small" tone="muted">
                {health.weight} kg
              </AppText>
            </View>
          </View>
        </Card>
      ) : null}

      <Button label="Save entry" onPress={save} loading={saving} style={{ marginTop: spacing.xl }} />
      <AppText variant="small" tone="muted" center style={{ marginTop: spacing.md }}>
        Weigh yourself at the same time of day for the most useful trend. Your advice will be refreshed
        automatically.
      </AppText>
    </Screen>
  );
}
