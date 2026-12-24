import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { typography } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

type Variant = keyof typeof typography;
type Tone = 'default' | 'muted' | 'primary' | 'secondary' | 'accent' | 'danger' | 'inverse' | 'success';

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
  center?: boolean;
  style?: TextStyle | TextStyle[];
}

export function AppText({ variant = 'body', tone = 'default', center, style, ...rest }: AppTextProps) {
  const { colors } = useAppTheme();

  const toneColor: Record<Tone, string> = {
    default: colors.text,
    muted: colors.textMuted,
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    danger: colors.danger,
    inverse: colors.textInverse,
    success: colors.success,
  };

  return (
    <Text
      {...rest}
      style={[
        typography[variant] as TextStyle,
        { color: toneColor[tone] },
        center ? { textAlign: 'center' } : null,
        style,
      ]}
    />
  );
}
