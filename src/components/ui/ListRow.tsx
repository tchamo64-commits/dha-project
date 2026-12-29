import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { radius, shadow, spacing, TOUCH_TARGET } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { useIsMobileView } from '@/utils/viewport';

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
  const { colors, mode } = useAppTheme();
  const isMobile = useIsMobileView();
  const hasSwitch = typeof switchValue === 'boolean';
  const clickable = Boolean(onPress) && !hasSwitch;
  const [revealed, setRevealed] = useState(false);

  // Non-clickable rows never get a card surface. Clickable rows keep their
  // original cards on mobile; on web the card appears on hover.
  const cardVisible = clickable && (isMobile || revealed);

  const handlePress = () => {
    if (!onPress) return;
    if (!isMobile && !revealed) {
      setRevealed(true);
      return;
    }
    onPress();
  };

  return (
    <Pressable
      onPress={hasSwitch ? undefined : handlePress}
      onHoverIn={clickable && !isMobile ? () => setRevealed(true) : undefined}
      onHoverOut={clickable && !isMobile ? () => setRevealed(false) : undefined}
      disabled={!onPress && !hasSwitch}
      accessibilityRole={hasSwitch ? 'switch' : onPress ? 'button' : 'text'}
      accessibilityState={clickable && !isMobile ? { expanded: revealed } : undefined}
      style={({ pressed }) => [
        styles.row,
        cardVisible ? {
          backgroundColor: colors.card,
          // On mobile, adjacent rows form one continuous card as before;
          // on web the revealed hover card is its own bordered flex card.
          ...(isMobile ? {} : {
            borderColor: colors.border,
            borderWidth: StyleSheet.hairlineWidth,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            marginVertical: spacing.xs,
            ...shadow(mode),
          }),
        } : null,
        { opacity: pressed && onPress ? 0.7 : 1 },
      ]}
    >
      {icon ? (
        <View style={[styles.iconWrap, cardVisible ? { backgroundColor: colors.cardMuted } : null]}>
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
        <Ionicons
          name={isMobile ? 'chevron-forward' : revealed ? 'arrow-forward' : 'chevron-forward'}
          size={18}
          color={revealed ? colors.primary : colors.textMuted}
        />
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
