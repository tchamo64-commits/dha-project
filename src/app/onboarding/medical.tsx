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
import { ConditionCard } from '@/components/health/ConditionCard';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { useOnboarding } from './_layout';
import { MEDICAL_CONDITIONS } from '@/constants/conditions';
import { useAppTheme } from '@/context/ThemeContext';
import { radius, spacing } from '@/constants/theme';

/** FR-011 .. FR-013: family ancestry, condition checkboxes and custom conditions. */
export default function MedicalStep() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { draft, update, toggleCondition } = useOnboarding();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEdit = params.mode === 'edit';

  const [customInput, setCustomInput] = useState('');

  const addCustom = () => {
    const value = customInput.trim();
    if (!value) return;
    if (draft.customConditions.some((c) => c.toLowerCase() === value.toLowerCase())) {
      setCustomInput('');
      return;
    }
    update({ customConditions: [...draft.customConditions, value] });
    setCustomInput('');
  };

  const removeCustom = (value: string) =>
    update({ customConditions: draft.customConditions.filter((c) => c !== value) });

  return (
    <Screen>
      <ScreenHeader
        title="Medical history"
        subtitle="Antecedents shape which foods and exercises we suggest"
        showBack={!isEdit}
        onBack={() => router.back()}
      />
      <StepIndicator steps={3} current={2} labels={['Metrics', 'Medical history', 'Location & budget']} />

      <InlineAlert
        tone="info"
        message="Only select what applies to you or your close family. This information stays in your Firebase account and is never shared."
      />

      <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
        Do you have any of these conditions?
      </AppText>

      {MEDICAL_CONDITIONS.map((meta) => (
        <ConditionCard
          key={meta.id}
          meta={meta}
          selected={draft.conditions.includes(meta.id)}
          onToggle={() => toggleCondition(meta.id)}
        />
      ))}

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Anything else?
      </AppText>
      <View style={styles.customRow}>
        <View style={{ flex: 1 }}>
          <Input
            value={customInput}
            onChangeText={setCustomInput}
            placeholder="Add your own condition"
            autoCapitalize="sentences"
            onSubmitEditing={addCustom}
            returnKeyType="done"
            style={{ marginBottom: 0 }}
          />
        </View>
        <Pressable
          onPress={addCustom}
          accessibilityRole="button"
          accessibilityLabel="Add condition"
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Ionicons name="add" size={22} color={colors.onPrimary} />
        </Pressable>
      </View>

      {draft.customConditions.length ? (
        <View style={styles.chips}>
          {draft.customConditions.map((condition) => (
            <Pressable
              key={condition}
              onPress={() => removeCustom(condition)}
              style={[styles.customChip, { backgroundColor: colors.cardMuted, borderColor: colors.border }]}
            >
              <AppText variant="caption">{condition}</AppText>
              <Ionicons name="close" size={13} color={colors.textMuted} style={{ marginLeft: 5 }} />
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={{ marginTop: spacing.lg }}>
        <Input
          label="Family ancestry / notes (optional)"
          value={draft.familyHistory}
          onChangeText={(value) => update({ familyHistory: value })}
          placeholder="e.g. father had hypertension, mother diabetic"
          multiline
          autoCapitalize="sentences"
          hint="Helps us warn you about hereditary risks."
        />
      </View>

      <Button
        label="Continue"
        icon="arrow-forward"
        iconPosition="right"
        onPress={() => router.push({ pathname: '/onboarding/location', params: { mode: isEdit ? 'edit' : 'new' } })}
        style={{ marginTop: spacing.lg }}
      />
      <Button
        label="None of these apply to me"
        variant="ghost"
        onPress={() => {
          update({ conditions: [], customConditions: [] });
          router.push({ pathname: '/onboarding/location', params: { mode: isEdit ? 'edit' : 'new' } });
        }}
        style={{ marginTop: spacing.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  customRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 0,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.md },
  customChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
});
