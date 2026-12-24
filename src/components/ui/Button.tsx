import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
}: ButtonProps) {
  const { colors } = useAppTheme();

  const isDisabled = disabled || loading;

  const background: Record<Variant, string> = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    outline: 'transparent',
    ghost: 'transparent',
    danger: colors.danger,
  };

  const foreground: Record<Variant, string> = {
    primary: colors.onPrimary,
    secondary: colors.textInverse,
    accent: '#FFFFFF',
    outline: colors.text,
    ghost: colors.primary,
    danger: '#FFFFFF',
  };

  const heights: Record<Size, number> = { sm: TOUCH_TARGET, md: 52, lg: 58 };
  const paddings: Record<Size, number> = { sm: spacing.md, md: spacing.lg, lg: spacing.xl };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: background[variant],
          minHeight: heights[size],
          paddingHorizontal: paddings[size],
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: colors.border,
          opacity: isDisabled ? 0.55 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground[variant]} />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' ? (
            <Ionicons name={icon} size={18} color={foreground[variant]} style={[styles.iconLeft, styles.noPointer]} />
          ) : null}
          <AppText variant={size === 'sm' ? 'caption' : 'bodyStrong'} style={{ color: foreground[variant] }}>
            {label}
          </AppText>
          {icon && iconPosition === 'right' ? (
            <Ionicons name={icon} size={18} color={foreground[variant]} style={[styles.iconRight, styles.noPointer]} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  noPointer: { pointerEvents: 'none' },
  iconLeft: { marginRight: spacing.sm },
  iconRight: { marginLeft: spacing.sm },
});
