import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Badge } from '@/components/ui/Chip';
import { BMI_COLORS, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { BMI_CATEGORY_INFO, bmiToProgress } from '@/utils/bmi';
import type { BmiCategory } from '@/types';

interface BmiGaugeProps {
  bmi: number;
  category: BmiCategory;
  size?: number;
  showBadge?: boolean;
}

/** Big tabular BMI number inside a colour-coded ring (GUI-002). */
export function BmiGauge({ bmi, category, size = 178, showBadge = true }: BmiGaugeProps) {
  const { mode, colors } = useAppTheme();
  const ringColor = BMI_COLORS[category]?.[mode] ?? colors.primary;

  return (
    <View style={styles.container}>
      <ProgressRing size={size} strokeWidth={14} progress={bmiToProgress(bmi)} color={ringColor}>
        <AppText variant="metric" style={{ color: ringColor }}>
          {bmi.toFixed(1)}
        </AppText>
        <AppText variant="small" tone="muted">
          kg/m²
        </AppText>
      </ProgressRing>
      {showBadge ? (
        <Badge
          label={BMI_CATEGORY_INFO[category].label}
          tone={BMI_CATEGORY_INFO[category].tone === 'primary' ? 'primary' : BMI_CATEGORY_INFO[category].tone}
          style={styles.badge}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  badge: { marginTop: spacing.md },
});
