import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { issueChallenge, verifyChallenge } from '@/services/twoFactor.service';
import { signOutUser } from '@/services/auth.service';
import { validateOtp } from '@/utils/validation';
import { toUserMessage } from '@/utils/errors';
import { radius, spacing } from '@/constants/theme';

/** FR-003 / NF-006: second factor after the password. */
export default function VerifyTwoFactorScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { pendingTwoFactor, completeTwoFactor, refresh, signOut } = useAuth();
  const params = useLocalSearchParams<{ destination?: string; demoCode?: string }>();

  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState(params.demoCode ?? '');
  const [destination, setDestination] = useState(params.destination ?? '');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);
  // Guards the redirect below while we navigate away after a successful check.
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (params.demoCode) setDemoCode(params.demoCode);
    if (params.destination) setDestination(params.destination);
  }, [params.demoCode, params.destination]);

  // Snapshot so the handlers below keep a stable, non-null reference.
  const pending = pendingTwoFactor;

  const submit = async () => {
    if (!pending) return;
    const validation = validateOtp(code);
    if (validation) {
      setFieldError(validation);
      return;
    }
    setFieldError(null);
    setError(null);
    setLoading(true);
    try {
      const ok = await verifyChallenge(pending.uid, code);
      if (!ok) {
        setError('That code is not valid or has expired. Request a new one.');
        return;
      }
      // Hold the guard, clear the pending state, then leave the screen last so
      // the auth gate takes over without bouncing back to /login.
      setVerified(true);
      completeTwoFactor();
      await refresh();
      router.replace('/');
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!pending) return;
    try {
      const challenge = await issueChallenge({
        uid: pending.uid,
        channel: 'email',
        destination: pending.email,
      });
      setDemoCode(challenge.demoCode ?? '');
      setDestination(challenge.destination);
      setCode('');
      setError(null);
      setResent(true);
    } catch (err) {
      setError(toUserMessage(err));
    }
  };

  const cancel = async () => {
    setVerified(true);
    completeTwoFactor();
    await signOut();
    router.replace('/(auth)/login');
  };

  if (!pending && !verified) return <Redirect href="/(auth)/login" />;

  return (
    <Screen>
      <ScreenHeader title="Verification code" subtitle="Two-factor authentication" showBack={false} />

      <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name="shield-checkmark" size={28} color={colors.primary} />
      </View>

      <AppText variant="body" tone="muted" style={{ marginBottom: spacing.lg }}>
        We sent a 6-digit code to{' '}
        <AppText variant="bodyStrong">{destination || pending?.email}</AppText>. Enter it below to
        finish signing in.
      </AppText>

      {demoCode ? (
        <InlineAlert
          tone="info"
          title="Demo mode"
          message={`No SMS gateway is connected yet, so your code is shown here: ${demoCode}`}
        />
      ) : null}

      {error ? <InlineAlert tone="error" message={error} /> : null}
      {resent ? <InlineAlert tone="success" message="A new code has been generated." /> : null}

      <Input
        label="6-digit code"
        value={code}
        onChangeText={(value) => setCode(value.replace(/[^0-9]/g, '').slice(0, 6))}
        placeholder="000000"
        keyboardType="number-pad"
        maxLength={6}
        icon="keypad-outline"
        error={fieldError}
        returnKeyType="done"
        onSubmitEditing={submit}
      />

      <Button label="Verify and continue" onPress={submit} loading={loading} />

      <View style={styles.resendRow}>
        <Pressable onPress={resend} accessibilityRole="button" hitSlop={8}>
          <AppText variant="caption" tone="primary" style={{ fontWeight: '700' }}>
            Resend code
          </AppText>
        </Pressable>
        <Pressable onPress={cancel} accessibilityRole="button" hitSlop={8}>
          <AppText variant="caption" tone="muted">
            Use another account
          </AppText>
        </Pressable>
      </View>

      <View style={[styles.note, { backgroundColor: colors.cardMuted }]}>
        <Ionicons name="time-outline" size={15} color={colors.textMuted} />
        <AppText variant="small" tone="muted" style={{ flex: 1, marginLeft: spacing.sm }}>
          Codes expire after 5 minutes. After 5 wrong attempts the challenge is locked and you must sign
          in again.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
});
