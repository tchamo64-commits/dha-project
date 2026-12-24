import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

type Tone = 'primary' | 'secondary' | 'accent' | 'neutral' | 'danger';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: Tone;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

export function Chip({ label, selected, onPress, icon, tone = 'primary', size = 'md', style }: ChipProps) {
  const { colors } = useAppTheme();

  const toneColor: Record<Tone, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    neutral: colors.textMuted,
    danger: colors.danger,
  };
  const toneSoft: Record<Tone, string> = {
    primary: colors.primarySoft,
    secondary: colors.secondarySoft,
    accent: colors.accentSoft,
    neutral: colors.cardMuted,
    danger: colors.dangerSoft,
  };

  const active = selected !== false;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: Boolean(selected) }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? toneSoft[tone] : 'transparent',
          borderColor: active ? toneColor[tone] : colors.border,
          minHeight: size === 'sm' ? 30 : TOUCH_TARGET - 4,
          paddingVertical: size === 'sm' ? 4 : spacing.sm,
          opacity: pressed && onPress ? 0.85 : 1,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={toneColor[tone]} style={styles.icon} /> : null}
      <AppText variant={size === 'sm' ? 'small' : 'caption'} style={{ color: active ? toneColor[tone] : colors.textMuted }}>
        {label}
      </AppText>
    </Pressable>
  );
}

interface BadgeProps {
  label: string;
  tone?: Tone;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'primary', icon, style }: BadgeProps) {
  const { colors } = useAppTheme();
  const toneColor: Record<Tone, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    neutral: colors.textMuted,
    danger: colors.danger,
  };
  const toneSoft: Record<Tone, string> = {
    primary: colors.primarySoft,
    secondary: colors.secondarySoft,
    accent: colors.accentSoft,
    neutral: colors.cardMuted,
    danger: colors.dangerSoft,
  };

  return (
    <View style={[styles.badge, { backgroundColor: toneSoft[tone] }, style]}>
      {icon ? <Ionicons name={icon} size={12} color={toneColor[tone]} style={{ marginRight: 4 }} /> : null}
      <AppText variant="small" style={{ color: toneColor[tone], fontWeight: '700' }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  icon: { marginRight: 5 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
