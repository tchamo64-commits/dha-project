import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { sendResetEmail } from '@/services/auth.service';
import { validateEmail } from '@/utils/validation';
import { toUserMessage } from '@/utils/errors';
import { useAuth } from '@/context/AuthContext';
import { spacing } from '@/constants/theme';

/** FR-005: password recovery by email. */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { dataMode } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const validation = validateEmail(email);
    if (validation) {
      setFieldError(validation);
      return;
    }
    setFieldError(null);
    setError(null);
    setLoading(true);
    try {
      await sendResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Reset password" subtitle="We will email you a secure reset link" />

      {sent ? (
        <>
          <InlineAlert
            tone="success"
            title="Check your inbox"
            message={
              dataMode === 'demo'
                ? 'Demo mode: a real reset email is only sent when Firebase is configured. You can still sign in with the password you registered.'
                : `A reset link is on its way to ${email}. It expires in one hour.`
            }
          />
          <AppText variant="caption" tone="muted" style={{ marginBottom: spacing.lg }}>
            Nothing arrived? Check spam, or try again in a few minutes.
          </AppText>
        </>
      ) : (
        <>
          {error ? <InlineAlert tone="error" message={error} /> : null}
          <Input
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            icon="mail-outline"
            error={fieldError}
            returnKeyType="send"
            onSubmitEditing={submit}
          />
          <Button label="Send reset link" onPress={submit} loading={loading} />
        </>
      )}

      <Button
        label="Back to sign in"
        variant="ghost"
        onPress={() => router.replace('/(auth)/login')}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}
