import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/ui/AppText';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import type { ConditionMeta } from '@/constants/conditions';

interface ConditionCardProps {
  meta: ConditionMeta;
  selected: boolean;
  onToggle: () => void;
}

/** FR-012: checkbox row for each antecedent. */
export function ConditionCard({ meta, selected, onToggle }: ConditionCardProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={meta.label}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: selected ? colors.primarySoft : colors.card,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.checkbox,
          {
            backgroundColor: selected ? colors.primary : 'transparent',
            borderColor: selected ? colors.primary : colors.border,
          },
        ]}
      >
        {selected ? <Ionicons name="checkmark" size={14} color={colors.onPrimary} /> : null}
      </View>
      <View style={styles.textBlock}>
        <AppText variant="bodyStrong" style={{ color: selected ? colors.primary : colors.text }}>
          {meta.label}
        </AppText>
        <AppText variant="small" tone="muted">
          {meta.description}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.md,
    borderWidth: 1.2,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 1,
  },
  textBlock: { flex: 1, gap: 2 },
});
