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
import { signInUser } from '@/services/auth.service';
import { isTwoFactorEnabled, issueChallenge } from '@/services/twoFactor.service';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { validateEmail } from '@/utils/validation';
import { toUserMessage } from '@/utils/errors';
import { spacing } from '@/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { beginTwoFactor, refresh } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    const emailError = validateEmail(email);
    if (emailError || !password) {
      setFieldErrors({ email: emailError ?? '', password: password ? '' : 'Enter your password.' });
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const user = await signInUser(email, password);

      // FR-003: if 2FA is on, require the OTP before entering the app.
      if (await isTwoFactorEnabled(user.uid)) {
        const challenge = await issueChallenge({
          uid: user.uid,
          channel: 'email',
          destination: user.email,
        });
        beginTwoFactor(user);
        router.replace({
          pathname: '/(auth)/verify-2fa',
          params: {
            destination: challenge.destination,
            demoCode: challenge.demoCode ?? '',
          },
        });
        return;
      }

      await refresh();
      router.replace('/');
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Welcome back" subtitle="Sign in to continue your health journey" />

      {error ? <InlineAlert tone="error" title="Could not sign you in" message={error} /> : null}

      <Input
        label="Email address"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        icon="mail-outline"
        error={fieldErrors.email || null}
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
        autoComplete="password"
        icon="lock-closed-outline"
        error={fieldErrors.password || null}
        returnKeyType="go"
        onSubmitEditing={submit}
      />

      <Pressable
        onPress={() => router.push('/(auth)/forgot-password')}
        accessibilityRole="button"
        style={{ alignSelf: 'flex-end', paddingVertical: spacing.sm }}
      >
        <AppText variant="caption" tone="primary">
          Forgot your password?
        </AppText>
      </Pressable>

      <Button label="Sign in" onPress={submit} loading={loading} style={{ marginTop: spacing.md }} />

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl }}>
        <AppText variant="caption" tone="muted">
          New to DHA?{' '}
        </AppText>
        <Pressable onPress={() => router.replace('/(auth)/register')} accessibilityRole="button">
          <AppText variant="caption" tone="primary" style={{ fontWeight: '700' }}>
            Create an account
          </AppText>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
        <Ionicons name="shield-checkmark-outline" size={16} color={colors.textMuted} />
        <AppText variant="small" tone="muted" center style={{ marginTop: 4 }}>
          Sessions are encrypted in transit (HTTPS) and stored securely on your device.
        </AppText>
      </View>
    </Screen>
  );
}
