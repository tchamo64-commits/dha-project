import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { registerUser } from '@/services/auth.service';
import { setTwoFactorEnabled } from '@/services/twoFactor.service';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import {
  passwordStrength,
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validation';
import { toUserMessage } from '@/utils/errors';
import { spacing, radius } from '@/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { refresh } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [consent, setConsent] = useState(false);
  const [enable2fa, setEnable2fa] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);

  const submit = async () => {
    setError(null);
    const nextErrors: Record<string, string> = {};
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmationError = validatePasswordConfirmation(password, confirmation);
    if (nameError) nextErrors.name = nameError;
    if (emailError) nextErrors.email = emailError;
    if (passwordError) nextErrors.password = passwordError;
    if (confirmationError) nextErrors.confirmation = confirmationError;
    if (!consent) nextErrors.consent = 'Please accept the privacy notice to continue.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const user = await registerUser({ name, email, password });
      // Let the profile document exist before storing security preferences.
      await refresh();
      if (enable2fa) await setTwoFactorEnabled(user.uid, true);
      router.replace('/onboarding/health');
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const strengthColor =
    strength.score >= 3 ? colors.primary : strength.score === 2 ? colors.secondary : colors.danger;

  return (
    <Screen>
      <ScreenHeader title="Create your account" subtitle="Step 1 of 4 · takes about 2 minutes" />

      {error ? <InlineAlert tone="error" title="Registration failed" message={error} /> : null}

      <Input
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Aïcha Tchamo"
        autoCapitalize="words"
        autoComplete="name"
        icon="person-outline"
        error={errors.name || null}
      />
      <Input
        label="Email address"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        icon="mail-outline"
        error={errors.email || null}
        hint="We use this for sign-in, password recovery and verification codes."
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry
        autoComplete="password"
        icon="lock-closed-outline"
        error={errors.password || null}
      />

      {password.length > 0 ? (
        <View style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {[0, 1, 2, 3].map((index) => (
              <View
                key={index}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: index < strength.score ? strengthColor : colors.cardMuted,
                }}
              />
            ))}
          </View>
          <AppText variant="small" style={{ color: strengthColor, marginTop: 4 }}>
            {strength.label}
          </AppText>
        </View>
      ) : null}

      <Input
        label="Confirm password"
        value={confirmation}
        onChangeText={setConfirmation}
        placeholder="Re-enter your password"
        secureTextEntry
        icon="lock-closed-outline"
        error={errors.confirmation || null}
      />

      <Pressable
        onPress={() => setEnable2fa((v) => !v)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: enable2fa }}
        style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.sm }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 7,
            borderWidth: 1.6,
            borderColor: enable2fa ? colors.primary : colors.border,
            backgroundColor: enable2fa ? colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: spacing.md,
            marginTop: 1,
          }}
        >
          {enable2fa ? <Ionicons name="checkmark" size={14} color={colors.onPrimary} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong">Protect my account with 2FA</AppText>
          <AppText variant="small" tone="muted">
            A 6-digit code will be required after your password. Recommended.
          </AppText>
        </View>
      </Pressable>

      <Pressable
        onPress={() => setConsent((v) => !v)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: consent }}
        style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.sm }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 7,
            borderWidth: 1.6,
            borderColor: consent ? colors.primary : errors.consent ? colors.danger : colors.border,
            backgroundColor: consent ? colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: spacing.md,
            marginTop: 1,
          }}
        >
          {consent ? <Ionicons name="checkmark" size={14} color={colors.onPrimary} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="small" tone="muted">
            I understand DHA gives general guidance only, and I consent to my health data being stored
            securely in Firebase (NF-007 / NF-008).
          </AppText>
          {errors.consent ? (
            <AppText variant="small" tone="danger" style={{ marginTop: 3 }}>
              {errors.consent}
            </AppText>
          ) : null}
        </View>
      </Pressable>

      <Button label="Create account" onPress={submit} loading={loading} style={{ marginTop: spacing.lg }} />

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          marginTop: spacing.lg,
          padding: spacing.md,
          borderRadius: radius.md,
          backgroundColor: colors.cardMuted,
        }}
      >
        <AppText variant="caption" tone="muted">
          Already registered?{' '}
        </AppText>
        <Pressable onPress={() => router.replace('/(auth)/login')} accessibilityRole="button">
          <AppText variant="caption" tone="primary" style={{ fontWeight: '700' }}>
            Sign in
          </AppText>
        </Pressable>
      </View>
    </Screen>
  );
}
