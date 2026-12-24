import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { TOUCH_TARGET, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  rightText?: string;
  destructive?: boolean;
  showChevron?: boolean;
}

export function ListRow({
  title,
  subtitle,
  icon,
  iconColor,
  onPress,
  switchValue,
  onSwitchChange,
  rightText,
  destructive,
  showChevron,
}: ListRowProps) {
  const { colors } = useAppTheme();
  const hasSwitch = typeof switchValue === 'boolean';

  return (
    <Pressable
      onPress={hasSwitch ? undefined : onPress}
      disabled={!onPress && !hasSwitch}
      accessibilityRole={hasSwitch ? 'switch' : onPress ? 'button' : 'text'}
      style={({ pressed }) => [styles.row, { opacity: pressed && onPress ? 0.7 : 1 }]}
    >
      {icon ? (
        <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
          <Ionicons name={icon} size={18} color={iconColor ?? colors.primary} />
        </View>
      ) : null}
      <View style={styles.textBlock}>
        <AppText variant="bodyStrong" tone={destructive ? 'danger' : 'default'}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="small" tone="muted" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: colors.cardMuted, true: colors.primary }}
          thumbColor={colors.card}
          accessibilityLabel={title}
        />
      ) : rightText ? (
        <AppText variant="caption" tone="muted">
          {rightText}
        </AppText>
      ) : showChevron !== false && onPress ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH_TARGET + 12,
    paddingVertical: spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textBlock: { flex: 1, paddingRight: spacing.sm },
  subtitle: { marginTop: 1 },
});
