import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

type Tone = 'info' | 'warning' | 'error' | 'success';

interface InlineAlertProps {
  tone?: Tone;
  title?: string;
  message: string;
  style?: object;
}

export function InlineAlert({ tone = 'info', title, message, style }: InlineAlertProps) {
  const { colors } = useAppTheme();

  const map: Record<Tone, { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }> = {
    info: { bg: colors.accentSoft, fg: colors.accent, icon: 'information-circle' },
    warning: { bg: colors.warningSoft, fg: colors.warning, icon: 'warning' },
    error: { bg: colors.dangerSoft, fg: colors.danger, icon: 'alert-circle' },
    success: { bg: colors.primarySoft, fg: colors.primary, icon: 'checkmark-circle' },
  };
  const { bg, fg, icon } = map[tone];

  return (
    <View style={[styles.container, { backgroundColor: bg, borderColor: fg + '33' }, style]}>
      <Ionicons name={icon} size={18} color={fg} style={styles.icon} />
      <View style={styles.textBlock}>
        {title ? (
          <AppText variant="caption" style={{ color: fg, fontWeight: '700' }}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="caption" style={{ color: colors.text }}>
          {message}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  icon: { marginRight: spacing.sm, marginTop: 1 },
  textBlock: { flex: 1, gap: 2 },
});
