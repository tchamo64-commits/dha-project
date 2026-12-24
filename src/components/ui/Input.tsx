import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { TOUCH_TARGET, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface InputProps {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string | null;
  hint?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'email' | 'password' | 'name' | 'tel' | 'off';
  maxLength?: number;
  icon?: keyof typeof Ionicons.glyphMap;
  suffix?: string;
  editable?: boolean;
  multiline?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: 'done' | 'next' | 'go' | 'send';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete = 'off',
  maxLength,
  icon,
  suffix,
  editable = true,
  multiline = false,
  onSubmitEditing,
  returnKeyType,
  style,
  accessibilityLabel,
}: InputProps) {
  const { colors } = useAppTheme();
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));
  const [focused, setFocused] = useState(false);

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <AppText variant="caption" tone="muted" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.inputBackground,
            borderColor,
            borderWidth: focused || error ? 1.8 : 1,
            opacity: editable ? 1 : 0.6,
          },
          multiline && styles.multilineField,
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={18} color={colors.textMuted} style={styles.leftIcon} />
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={false}
          maxLength={maxLength}
          editable={editable}
          multiline={multiline}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            typography.body,
            styles.input,
            { color: colors.text },
            multiline && styles.multilineInput,
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.trailing}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={19} color={colors.textMuted} />
          </Pressable>
        ) : null}
        {suffix ? (
          <AppText variant="caption" tone="muted" style={styles.suffix}>
            {suffix}
          </AppText>
        ) : null}
      </View>
      {error ? (
        <View style={styles.messageRow}>
          <Ionicons name="alert-circle" size={14} color={colors.danger} />
          <AppText variant="small" tone="danger" style={styles.message}>
            {error}
          </AppText>
        </View>
      ) : hint ? (
        <AppText variant="small" tone="muted" style={styles.message}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: { marginBottom: spacing.xs + 2 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    minHeight: TOUCH_TARGET + 8,
    paddingHorizontal: spacing.md,
  },
  multilineField: { alignItems: 'flex-start', minHeight: 96, paddingVertical: spacing.sm },
  input: { flex: 1, paddingVertical: spacing.sm + 2 },
  multilineInput: { textAlignVertical: 'top', minHeight: 76 },
  leftIcon: { marginRight: spacing.sm },
  trailing: { paddingLeft: spacing.sm },
  suffix: { marginLeft: spacing.sm },
  messageRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs + 1 },
  message: { marginTop: spacing.xs + 1, marginLeft: 2 },
});
