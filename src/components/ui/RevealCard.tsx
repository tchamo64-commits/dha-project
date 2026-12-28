import React, { useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { radius, shadow, spacing, TOUCH_TARGET } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface RevealCardProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Quiet at rest (plain row on the background, no box). On hover (web) or the
 * first tap (touch), the flex card appears; pressing it then performs onPress.
 */
export function RevealCard({
  title,
  subtitle,
  actionLabel = 'Open',
  icon,
  accentColor,
  onPress,
  style,
}: RevealCardProps) {
  const { colors, mode } = useAppTheme();
  const [revealed, setRevealed] = useState(false);

  const handlePress = () => {
    if (!revealed) {
      setRevealed(true);
      return;
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      onHoverIn={() => setRevealed(true)}
      onHoverOut={() => setRevealed(false)}
      accessibilityRole="button"
      accessibilityState={{ expanded: revealed }}
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.base,
        revealed ? {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: StyleSheet.hairlineWidth,
          borderRadius: radius.lg,
          padding: spacing.lg,
          ...shadow(mode),
        } : null,
        { opacity: pressed ? 0.9 : 1 },
        style,
      ]}
    >
      {accentColor && revealed ? (
        <View style={[styles.accent, { backgroundColor: accentColor }]} />
      ) : null}
      <View style={styles.header}>
        {icon ? (
          <Ionicons name={icon} size={18} color={accentColor ?? colors.primary} />
        ) : null}
        <AppText variant="bodyStrong" style={{ flex: 1, marginLeft: icon ? spacing.sm : 0 }}>
          {title}
        </AppText>
        <Ionicons
          name={revealed ? 'arrow-forward' : 'chevron-forward'}
          size={18}
          color={revealed ? colors.primary : colors.textMuted}
        />
      </View>
      {subtitle ? (
        <AppText variant="small" tone="muted" style={{ marginTop: 4 }}>
          {subtitle}
        </AppText>
      ) : null}
      {revealed ? (
        <View style={styles.action}>
          <AppText variant="small" tone="primary">
            {actionLabel} →
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH_TARGET + 12,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  action: { marginTop: spacing.md, paddingTop: spacing.sm },
  accent: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
    borderTopRightRadius: 2, borderBottomRightRadius: 2,
  },
});
