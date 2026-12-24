import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TOUCH_TARGET, radius } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  color?: string;
  size?: number;
}

/** 44x44 icon-only button (NF-010) with a proper accessible name. */
export function IconButton({ icon, onPress, accessibilityLabel, color, size = 20 }: IconButtonProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.cardMuted, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name={icon} size={size} color={color ?? colors.text} style={styles.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The glyph must not swallow the tap: the Pressable is the touch target.
  icon: { pointerEvents: 'none' },
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
