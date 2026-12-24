import React, { useState } from 'react';
import { Linking, Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ListRow } from '@/components/ui/ListRow';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { Badge } from '@/components/ui/Chip';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme, type ThemePreference } from '@/context/ThemeContext';
import { changePassword, deleteAccount } from '@/services/auth.service';
import { setTwoFactorEnabled } from '@/services/twoFactor.service';
import { getBmiHistory } from '@/services/health.service';
import { appConfig } from '@/constants/env';
import { validatePassword, validatePasswordConfirmation } from '@/utils/validation';
import { toUserMessage } from '@/utils/errors';
import { confirmAction, notify } from '@/utils/dialogs';
import { formatDate } from '@/utils/format';
import { spacing } from '@/constants/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, preference: themePreference, setPreference } = useAppTheme();
  const {
    user,
    profile,
    health,
    dataMode,
    signOut,
    setProfilePatch,
    twoFactorEnabled,
  } = useAuth();

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [exporting, setExporting] = useState(false);

  const preference = themePreference;

  const toggle2fa = async (value: boolean) => {
    if (!user) return;
    try {
      await setTwoFactorEnabled(user.uid, value);
      await setProfilePatch({ twoFactorEnabled: value });
      notify(
        value ? '2FA enabled' : '2FA disabled',
        value
          ? 'You will be asked for a 6-digit code the next time you sign in.'
          : 'Your account is now protected by password only.'
      );
    } catch (err) {
      notify('Could not update 2FA', toUserMessage(err));
    }
  };

  const submitPassword = async () => {
    setPasswordError(null);
    setPasswordMessage(null);
    const nextError = validatePassword(newPassword);
    const confirmError = validatePasswordConfirmation(newPassword, confirmPassword);
    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (nextError) {
      setPasswordError(nextError);
      return;
    }
    if (confirmError) {
      setPasswordError(confirmError);
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMessage('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
    } catch (err) {
      setPasswordError(toUserMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const exportData = async () => {
    if (!user || !health) return;
    setExporting(true);
    try {
      const records = await getBmiHistory(user.uid, 120);
      const lines = [
        'date,weight_kg,height_cm,bmi,classification',
        ...records
          .slice()
          .reverse()
          .map((r) => `${new Date(r.recordedAt).toISOString()},${r.weight},${r.height},${r.bmi},${r.bmiClassification}`),
      ];
      await Share.share({
        title: 'My DHA health report',
        message: `Daily Health Assistant export\nName: ${profile?.name}\nBMI: ${health.bmi} (${health.bmiClassification})\nRegion: ${health.location.region}\n\n${lines.join('\n')}`,
      });
    } catch (err) {
      notify('Export failed', toUserMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletePassword) {
      setDeleteError('Enter your password to confirm.');
      return;
    }
    try {
      await deleteAccount(deletePassword);
      router.replace('/(auth)/welcome');
    } catch (err) {
      setDeleteError(toUserMessage(err));
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Settings" subtitle="Appearance, security and privacy" />

      {passwordMessage ? <InlineAlert tone="success" message={passwordMessage} /> : null}

      <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
        Appearance
      </AppText>
      <Card>
        <SegmentedControl
          options={[
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
          value={preference}
          onChange={(value) => {
            // Applies immediately and persists for the next launch…
            setPreference(value as ThemePreference);
            // …and is stored on the profile so it follows the user across devices.
            void setProfilePatch({ preferences: { ...profile?.preferences, theme: value as ThemePreference } });
          }}
        />
        <AppText variant="small" tone="muted" style={{ marginTop: spacing.md }}>
          Dark mode uses the deeper charcoal-teal palette — easier on the eyes for evening workouts.
        </AppText>
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Security
      </AppText>
      <Card>
        <ListRow
          icon="shield-checkmark-outline"
          title="Two-factor authentication"
          subtitle="Require a 6-digit code at sign-in"
          switchValue={twoFactorEnabled}
          onSwitchChange={toggle2fa}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <ListRow
          icon="key-outline"
          title="Change password"
          subtitle="You will need your current password"
          onPress={() => setShowPasswordForm((v) => !v)}
        />
        {showPasswordForm ? (
          <View style={{ marginTop: spacing.md }}>
            {passwordError ? <InlineAlert tone="error" message={passwordError} /> : null}
            <Input label="Current password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry />
            <Input label="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry hint="At least 8 characters, with letters and numbers." />
            <Input label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
            <Button label="Update password" size="sm" onPress={submitPassword} loading={savingPassword} />
          </View>
        ) : null}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <ListRow
          icon="notifications-outline"
          title="Reminders"
          subtitle="Daily nudge to log your weight"
          switchValue={profile?.preferences?.notificationsEnabled ?? true}
          onSwitchChange={(value) =>
            void setProfilePatch({ preferences: { ...profile?.preferences, notificationsEnabled: value } })
          }
        />
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Privacy & data
      </AppText>
      <Card>
        <ListRow
          icon="download-outline"
          title="Export my data"
          subtitle="Share a CSV of your BMI history"
          onPress={exportData}
          rightText={exporting ? 'Preparing…' : undefined}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <ListRow
          icon="document-text-outline"
          title="Privacy policy"
          subtitle="How your health data is stored"
          onPress={() => void Linking.openURL(appConfig.privacyPolicyUrl)}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <ListRow
          icon="trash-outline"
          title="Delete my account"
          subtitle="Permanently removes your profile and health data"
          destructive
          iconColor={colors.danger}
          onPress={() => setShowDelete((v) => !v)}
        />
        {showDelete ? (
          <View style={{ marginTop: spacing.md }}>
            <InlineAlert
              tone="error"
              title="This cannot be undone"
              message="Your profile, health records, advice history and uploaded documents will be deleted."
            />
            {deleteError ? <InlineAlert tone="error" message={deleteError} /> : null}
            <Input label="Confirm with your password" value={deletePassword} onChangeText={setDeletePassword} secureTextEntry />
            <Button label="Delete permanently" variant="danger" size="sm" onPress={confirmDelete} />
          </View>
        ) : null}
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        About
      </AppText>
      <Card>
        <View style={styles.aboutRow}>
          <AppText variant="caption" tone="muted">
            Version
          </AppText>
          <AppText variant="caption">{appConfig.version}</AppText>
        </View>
        <View style={styles.aboutRow}>
          <AppText variant="caption" tone="muted">
            Data backend
          </AppText>
          <Badge
            label={dataMode === 'firebase' ? 'Firebase' : 'Local demo'}
            tone={dataMode === 'firebase' ? 'primary' : 'neutral'}
          />
        </View>
        {profile?.createdAt ? (
          <View style={styles.aboutRow}>
            <AppText variant="caption" tone="muted">
              Account created
            </AppText>
            <AppText variant="caption">{formatDate(profile.createdAt)}</AppText>
          </View>
        ) : null}
        <AppText variant="small" tone="muted" style={{ marginTop: spacing.md }}>
          {appConfig.disclaimer}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.md }}>
          <Ionicons name="mail-outline" size={14} color={colors.textMuted} />
          <AppText variant="small" tone="muted" style={{ marginLeft: 6 }}>
            {appConfig.supportEmail}
          </AppText>
        </View>
      </Card>

      <Button
        label="Sign out"
        variant="outline"
        icon="log-out-outline"
        onPress={() =>
          confirmAction({
            title: 'Sign out',
            message: 'Are you sure you want to sign out?',
            confirmLabel: 'Sign out',
            destructive: true,
            onConfirm: () => void signOut(),
          })
        }
        style={{ marginTop: spacing.xl }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.xs },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
});
