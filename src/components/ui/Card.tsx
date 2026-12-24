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
}

export function Card({ children, onPress, style, accentColor, padded = true, elevated = true }: CardProps) {
  const { colors, mode } = useAppTheme();

  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          overflow: 'hidden',
          padding: padded ? spacing.lg : 0,
        },
        elevated && shadow(mode),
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
    borderWidth: StyleSheet.hairlineWidth,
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
