import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/ui/AppText';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface MetricTileProps {
  label: string;
  value: string;
  unit?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  color?: string;
  hint?: string;
}

export function MetricTile({ label, value, unit, icon, color, hint }: MetricTileProps) {
  const { colors } = useAppTheme();
  const accent = color ?? colors.primary;

  return (
    <View style={[styles.tile, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        {icon ? <Ionicons name={icon} size={15} color={accent} /> : null}
        <AppText variant="small" tone="muted" style={styles.label}>
          {label}
        </AppText>
      </View>
      <View style={styles.valueRow}>
        <AppText variant="metricSmall">{value}</AppText>
        {unit ? (
          <AppText variant="small" tone="muted" style={styles.unit}>
            {unit}
          </AppText>
        ) : null}
      </View>
      {hint ? (
        <AppText variant="small" tone="muted" numberOfLines={1}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    minHeight: 88,
    justifyContent: 'space-between',
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  label: { marginLeft: 4 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: spacing.xs },
  unit: { marginLeft: 3 },
});
