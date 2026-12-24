import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, Chip } from '@/components/ui/Chip';
import { ListRow } from '@/components/ui/ListRow';
import { IconButton } from '@/components/ui/IconButton';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { uploadAvatar, uploadMedicalDocument, listMedicalDocuments, deleteMedicalDocument } from '@/services/storage.service';
import { CONDITION_LABEL } from '@/constants/conditions';
import { INCOME_TIER_LABEL } from '@/constants/locations';
import { formatDate, formatMoney, initials } from '@/utils/format';
import { toUserMessage } from '@/utils/errors';
import { confirmAction } from '@/utils/dialogs';
import { BMI_CATEGORY_INFO } from '@/utils/bmi';
import { spacing } from '@/constants/theme';
import type { MedicalDocument } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, profile, health, subscription, isPremium, setProfilePatch, signOut } = useAuth();

  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void listMedicalDocuments(user.uid).then(setDocuments);
  }, [user]);

  const changePhoto = useCallback(async () => {
    if (!user) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Photo permission is required to change your picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (result.canceled || !result.assets[0]) return;
    setBusy(true);
    setError(null);
    try {
      const url = await uploadAvatar(user.uid, result.assets[0].uri);
      await setProfilePatch({ photoURL: url });
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setBusy(false);
    }
  }, [user, setProfilePatch]);

  const addDocument = useCallback(async () => {
    if (!user) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      setBusy(true);
      setError(null);
      const uploaded = await uploadMedicalDocument(user.uid, {
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType ?? undefined,
        size: asset.size ?? undefined,
      });
      setDocuments((current) => [uploaded, ...current]);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setBusy(false);
    }
  }, [user]);

  const removeDocument = useCallback(
    (document: MedicalDocument) => {
      if (!user) return;
      confirmAction({
        title: 'Remove document',
        message: `Delete "${document.name}"? This cannot be undone.`,
        confirmLabel: 'Delete',
        destructive: true,
        onConfirm: () => {
          void (async () => {
            await deleteMedicalDocument(user.uid, document);
            setDocuments((current) => current.filter((d) => d.id !== document.id));
          })();
        },
      });
    },
    [user]
  );

  if (!user || !profile) {
    return (
      <Screen>
        <AppText variant="h1" style={{ marginTop: spacing.xl }}>
          Profile
        </AppText>
        <AppText variant="body" tone="muted" style={{ marginTop: spacing.sm }}>
          Sign in to see your profile.
        </AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="h1">Profile</AppText>
        <IconButton
          icon="settings-outline"
          onPress={() => router.push('/settings')}
          accessibilityLabel="Open settings"
        />
      </View>

      {error ? <InlineAlert tone="error" message={error} /> : null}

      <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <Pressable onPress={changePhoto} accessibilityRole="button" accessibilityLabel="Change profile photo">
          {profile.photoURL ? (
            <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
              <AppText variant="h1" tone="primary">
                {initials(profile.name)}
              </AppText>
            </View>
          )}
          <View style={[styles.cameraBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="camera" size={13} color={colors.onPrimary} />
          </View>
        </Pressable>

        <AppText variant="h2" style={{ marginTop: spacing.md }}>
          {profile.name}
        </AppText>
        <AppText variant="caption" tone="muted">
          {profile.email}
        </AppText>

        <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm }}>
          <Badge label={isPremium ? 'Premium member' : 'Free plan'} tone={isPremium ? 'secondary' : 'neutral'} icon={isPremium ? 'star' : undefined} />
          {profile.twoFactorEnabled ? <Badge label="2FA on" tone="primary" icon="shield-checkmark" /> : null}
        </View>

        {busy ? (
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.sm }}>
            Uploading…
          </AppText>
        ) : null}
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Health profile
      </AppText>

      <Card>
        {health ? (
          <>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCell}>
                <AppText variant="small" tone="muted">
                  BMI
                </AppText>
                <AppText variant="metricSmall">{health.bmi}</AppText>
                <AppText variant="small" tone="muted">
                  {BMI_CATEGORY_INFO[health.bmiClassification].label}
                </AppText>
              </View>
              <View style={styles.summaryCell}>
                <AppText variant="small" tone="muted">
                  Age
                </AppText>
                <AppText variant="metricSmall">{health.age}</AppText>
                <AppText variant="small" tone="muted">
                  years
                </AppText>
              </View>
              <View style={styles.summaryCell}>
                <AppText variant="small" tone="muted">
                  Height
                </AppText>
                <AppText variant="metricSmall">{health.height}</AppText>
                <AppText variant="small" tone="muted">
                  cm
                </AppText>
              </View>
              <View style={styles.summaryCell}>
                <AppText variant="small" tone="muted">
                  Weight
                </AppText>
                <AppText variant="metricSmall">{health.weight}</AppText>
                <AppText variant="small" tone="muted">
                  kg
                </AppText>
              </View>
            </View>
            <Button
              label="Edit metrics"
              icon="create-outline"
              variant="outline"
              size="sm"
              onPress={() => router.push('/onboarding/health?mode=edit')}
              style={{ marginTop: spacing.md }}
            />
          </>
        ) : (
          <Button label="Add my health data" onPress={() => router.push('/onboarding/health')} />
        )}
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.sectionHeader}>
          <AppText variant="bodyStrong">Medical history</AppText>
          <Pressable onPress={() => router.push('/onboarding/medical?mode=edit')} hitSlop={8}>
            <AppText variant="small" tone="primary">
              Edit
            </AppText>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm }}>
          {health?.medicalHistory?.conditions?.length ? (
            health.medicalHistory.conditions.map((condition) => (
              <Chip key={condition} label={CONDITION_LABEL[condition] ?? condition} tone="danger" size="sm" selected />
            ))
          ) : (
            <AppText variant="small" tone="muted">
              No conditions recorded.
            </AppText>
          )}
          {health?.medicalHistory?.customConditions?.map((condition) => (
            <Chip key={condition} label={condition} tone="neutral" size="sm" selected />
          ))}
        </View>
        {health?.medicalHistory?.familyHistory ? (
          <View style={{ marginTop: spacing.sm }}>
            <AppText variant="small" tone="muted">
              Family notes
            </AppText>
            <AppText variant="caption">{health.medicalHistory.familyHistory}</AppText>
          </View>
        ) : null}
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.sectionHeader}>
          <AppText variant="bodyStrong">Location & budget</AppText>
          <Pressable onPress={() => router.push('/onboarding/location?mode=edit')} hitSlop={8}>
            <AppText variant="small" tone="primary">
              Edit
            </AppText>
          </Pressable>
        </View>
        {health ? (
          <View style={{ marginTop: spacing.sm, gap: 4 }}>
            <AppText variant="small" tone="muted">
              {health.location.city ? `${health.location.city}, ` : ''}
              {health.location.region} region
            </AppText>
            <AppText variant="small" tone="muted">
              {formatMoney(health.incomeLevel.amount, health.incomeLevel.currency)} per month ·{' '}
              {INCOME_TIER_LABEL[health.incomeLevel.tier]}
            </AppText>
          </View>
        ) : null}
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Medical documents
      </AppText>
      <Card>
        <AppText variant="small" tone="muted">
          Store lab results, prescriptions or reports securely in your Firebase Storage folder. Only you can
          read them.
        </AppText>
        <Button
          label="Upload a document"
          icon="cloud-upload-outline"
          variant="outline"
          size="sm"
          onPress={addDocument}
          loading={busy}
          style={{ marginTop: spacing.md }}
        />

        {documents.length ? (
          <View style={{ marginTop: spacing.md }}>
            {documents.map((document) => (
              <Pressable
                key={document.id}
                onLongPress={() => removeDocument(document)}
                accessibilityRole="button"
                accessibilityHint="Long press to delete"
                style={[styles.documentRow, { borderColor: colors.border }]}
              >
                <Ionicons name="document-attach-outline" size={18} color={colors.accent} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="caption" numberOfLines={1}>
                    {document.name}
                  </AppText>
                  <AppText variant="small" tone="muted">
                    {formatDate(document.uploadedAt)}
                  </AppText>
                </View>
                <Pressable onPress={() => removeDocument(document)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={17} color={colors.danger} />
                </Pressable>
              </Pressable>
            ))}
            <AppText variant="small" tone="muted" style={{ marginTop: spacing.sm }}>
              Long-press or tap the bin to delete.
            </AppText>
          </View>
        ) : (
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.md }}>
            No documents uploaded yet.
          </AppText>
        )}
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Account
      </AppText>
      <Card>
        <ListRow
          icon="star-outline"
          title={isPremium ? 'Manage subscription' : 'Upgrade to Premium'}
          subtitle={
            subscription?.endDate && isPremium
              ? `Renews ${formatDate(subscription.endDate)}`
              : 'Monthly or annual plan with Mobile Money'
          }
          onPress={() => router.push('/subscription')}
        />
        <ListRow
          icon="settings-outline"
          title="Settings & privacy"
          subtitle="Appearance, security, 2FA, data export"
          onPress={() => router.push('/settings')}
        />
        <ListRow
          icon="log-out-outline"
          title="Sign out"
          destructive
          iconColor={colors.danger}
          onPress={() =>
            confirmAction({
              title: 'Sign out',
              message: 'Are you sure you want to sign out?',
              confirmLabel: 'Sign out',
              destructive: true,
              onConfirm: () => void signOut(),
            })
          }
        />
      </Card>

      <AppText variant="small" tone="muted" center style={{ marginTop: spacing.xl }}>
        Member since {formatDate(profile.createdAt)}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryRow: { flexDirection: 'row' },
  summaryCell: { flex: 1, alignItems: 'center' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
  },
});
