import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, shadow, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Accent strip on the left edge, e.g. for category colour-coding. */
  accentColor?: string;
  padded?: boolean;
  elevated?: boolean;
  /** Keep a filled/bordered card surface only for a hero or prominent notice. */
  surface?: boolean;
  /** Hairline separator for flat sections stacked on the background. */
  divider?: boolean;
}

/**
 * Flat by default: a plain content section on the screen background, so the
 * UI is not cluttered with boxed cards. Pass `surface` for the few places that
 * genuinely need an elevated card (hero BMI, premium notice).
 */
export function Card({
  children,
  onPress,
  style,
  accentColor,
  padded,
  elevated = true,
  surface = false,
  divider = false,
}: CardProps) {
  const { colors, mode } = useAppTheme();
  const padding = padded ?? surface;

  const content = (
    <View
      style={[
        styles.card,
        surface ? {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: StyleSheet.hairlineWidth,
          ...(elevated ? shadow(mode) : {}),
        } : null,
        divider && !surface ? {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
          paddingBottom: spacing.md,
        } : null,
        { overflow: 'hidden', padding: padding ? spacing.lg : 0 },
        style,
      ]}
    >
      {accentColor ? (
        <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
      ) : null}
      {children}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.995 : 1 }] })}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
});
