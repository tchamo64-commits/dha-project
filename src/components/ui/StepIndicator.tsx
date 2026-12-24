import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface StepIndicatorProps {
  steps: number;
  current: number; // 1-based
  labels?: string[];
}

export function StepIndicator({ steps, current, labels }: StepIndicatorProps) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <View style={styles.bars}>
        {Array.from({ length: steps }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              { backgroundColor: index < current ? colors.primary : colors.cardMuted },
            ]}
          />
        ))}
      </View>
      <AppText variant="small" tone="muted">
        Step {current} of {steps}
        {labels?.[current - 1] ? ` · ${labels[current - 1]}` : ''}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  bars: { flexDirection: 'row', gap: 6, marginBottom: spacing.sm },
  bar: { flex: 1, height: 5, borderRadius: 3 },
});
