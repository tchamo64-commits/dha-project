import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { classifyBmi } from '@/utils/bmi';
import { BMI_COLORS } from '@/constants/theme';
import type { BmiRecord } from '@/types';

interface BmiChartProps {
  records: BmiRecord[];
  height?: number;
}

/**
 * FR-027: BMI trend line.
 * The healthy WHO band (18.5–24.9) is drawn as a shaded guide.
 */
export function BmiChart({ records, height = 170 }: BmiChartProps) {
  const { colors, mode } = useAppTheme();

  if (records.length < 2) {
    return (
      <View style={[styles.empty, { borderColor: colors.border }]}>
        <AppText variant="caption" tone="muted" center>
          Log your weight at least twice to see your BMI trend.
        </AppText>
      </View>
    );
  }

  const ordered = [...records].sort((a, b) => a.recordedAt - b.recordedAt).slice(-14);
  const width = 300;
  const padding = { top: 14, bottom: 22, left: 6, right: 6 };
  const values = ordered.map((r) => r.bmi);
  const min = Math.min(16, ...values) - 1;
  const max = Math.max(30, ...values) + 1;

  const x = (index: number) =>
    padding.left + (index / Math.max(1, ordered.length - 1)) * (width - padding.left - padding.right);
  const y = (value: number) =>
    padding.top + (1 - (value - min) / (max - min)) * (height - padding.top - padding.bottom);

  const linePath = ordered
    .map((record, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(record.bmi)}`)
    .join(' ');

  const bandTop = y(24.9);
  const bandBottom = y(18.5);

  return (
    <View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Line x1={0} y1={bandTop} x2={width} y2={bandTop} stroke={colors.border} strokeWidth={1} />
        <Line x1={0} y1={bandBottom} x2={width} y2={bandBottom} stroke={colors.border} strokeWidth={1} />
        <Path
          d={`M 0 ${bandTop} L ${width} ${bandTop} L ${width} ${bandBottom} L 0 ${bandBottom} Z`}
          fill={colors.primarySoft}
          opacity={0.55}
        />
        <SvgText x={2} y={bandTop - 4} fill={colors.textMuted} fontSize={9}>
          24.9
        </SvgText>
        <SvgText x={2} y={bandBottom - 4} fill={colors.textMuted} fontSize={9}>
          18.5
        </SvgText>
        <Path d={linePath} stroke={colors.accent} strokeWidth={2.6} fill="none" strokeLinejoin="round" />
        {ordered.map((record, index) => (
          <Circle
            key={`${record.recordedAt}-${index}`}
            cx={x(index)}
            cy={y(record.bmi)}
            r={4}
            fill={BMI_COLORS[classifyBmi(record.bmi)]?.[mode] ?? colors.primary}
            stroke={colors.card}
            strokeWidth={1.6}
          />
        ))}
      </Svg>
      <View style={styles.legend}>
        <AppText variant="small" tone="muted">
          Last {ordered.length} entries · shaded band = WHO healthy range
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    borderStyle: 'dashed',
    padding: spacing.lg,
    alignItems: 'center',
  },
  legend: { marginTop: spacing.sm, alignItems: 'center' },
});
