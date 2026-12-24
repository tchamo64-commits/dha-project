import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, Chip } from '@/components/ui/Chip';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import {
  cancelSubscription,
  confirmPayment,
  planById,
  startSubscriptionPayment,
} from '@/services/subscription.service';
import { FREE_FEATURES, MOBILE_MONEY_PROVIDERS, PLANS } from '@/constants/plans';
import { formatMoney, formatDate } from '@/utils/format';
import { toUserMessage } from '@/utils/errors';
import { confirmAction, notify } from '@/utils/dialogs';
import { radius, spacing } from '@/constants/theme';
import type { PlanId } from '@/types';

export default function SubscriptionScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, health, subscription, isPremium, refresh } = useAuth();

  const [selectedPlan, setSelectedPlan] = useState<PlanId>(subscription?.planType ?? 'monthly');
  const [provider, setProvider] = useState<'mtn_momo' | 'orange_money'>('mtn_momo');
  const [phone, setPhone] = useState('');
  const [pendingReference, setPendingReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const plan = planById(selectedPlan);
  const currency = health?.incomeLevel.currency ?? 'XAF';
  const displayPrice = currency === 'USD' ? plan.priceUSD : plan.priceXAF;

  const pay = async () => {
    if (!user) return;
    setError(null);
    setLoading(true);
    try {
      const result = await startSubscriptionPayment({
        uid: user.uid,
        planId: selectedPlan,
        provider,
        currency,
        phoneNumber: phone,
      });
      setPendingReference(result.reference);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const confirm = async () => {
    if (!user || !pendingReference) return;
    setLoading(true);
    try {
      await confirmPayment(user.uid, pendingReference);
      await refresh();
      setPendingReference(null);
      notify('Subscription active', 'Premium features are now unlocked. Enjoy your full plan!');
      router.back();
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Premium" subtitle="Unlock the full DHA programme" />

      {error ? <InlineAlert tone="error" message={error} /> : null}

      {isPremium ? (
        <Card accentColor={colors.secondary}>
          <View style={styles.rowBetween}>
            <AppText variant="h3">Premium active</AppText>
            <Badge label="Active" tone="secondary" icon="star" />
          </View>
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
            {subscription?.planType === 'annual' ? 'Annual' : 'Monthly'} plan · renews{' '}
            {subscription?.endDate ? formatDate(subscription.endDate) : '—'}
          </AppText>
          <Button
            label="Cancel renewal"
            variant="outline"
            size="sm"
            onPress={() =>
              confirmAction({
                title: 'Cancel subscription',
                message: 'Your premium features stay active until the end date, then stop.',
                confirmLabel: 'Cancel renewal',
                cancelLabel: 'Keep premium',
                destructive: true,
                onConfirm: () => {
                  void (async () => {
                    if (!user) return;
                    await cancelSubscription(user.uid);
                    await refresh();
                  })();
                },
              })
            }
            style={{ marginTop: spacing.md }}
          />
        </Card>
      ) : null}

      {!isPremium ? (
        <>
          <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
            Choose your plan
          </AppText>
          {PLANS.map((item) => {
            const selected = selectedPlan === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelectedPlan(item.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.planCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: selected ? colors.secondary : colors.border,
                    borderWidth: selected ? 2 : 1,
                    opacity: pressed ? 0.95 : 1,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <AppText variant="h3">{item.name}</AppText>
                    {item.badge ? <Badge label={item.badge} tone="primary" style={{ marginLeft: spacing.sm }} /> : null}
                  </View>
                  <View
                    style={[
                      styles.radio,
                      { borderColor: selected ? colors.secondary : colors.border },
                    ]}
                  >
                    {selected ? <View style={[styles.radioDot, { backgroundColor: colors.secondary }]} /> : null}
                  </View>
                </View>
                <AppText variant="metricSmall" style={{ marginTop: spacing.xs }}>
                  {formatMoney(currency === 'USD' ? item.priceUSD : item.priceXAF, currency)}
                  <AppText variant="small" tone="muted">
                    {` / ${item.period}`}
                  </AppText>
                </AppText>
                <View style={{ marginTop: spacing.sm, gap: 4 }}>
                  {item.features.slice(0, 3).map((feature) => (
                    <View key={feature} style={styles.featureRow}>
                      <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
                      <AppText variant="small" style={{ flex: 1, marginLeft: 6 }}>
                        {feature}
                      </AppText>
                    </View>
                  ))}
                </View>
              </Pressable>
            );
          })}

          <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
            Pay with Mobile Money
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {MOBILE_MONEY_PROVIDERS.map((item) => (
              <Chip
                key={item.id}
                label={item.label}
                selected={provider === item.id}
                onPress={() => setProvider(item.id)}
                tone="secondary"
              />
            ))}
          </View>

          <Input
            label="Mobile Money number"
            value={phone}
            onChangeText={setPhone}
            placeholder="6XX XXX XXX"
            keyboardType="phone-pad"
            icon="call-outline"
            hint={MOBILE_MONEY_PROVIDERS.find((p) => p.id === provider)?.hint}
          />

          {pendingReference ? (
            <Card accentColor={colors.secondary}>
              <AppText variant="h3">Awaiting confirmation</AppText>
              <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
                Collection request sent for {formatMoney(displayPrice, currency)}. Approve the prompt on your
                phone, then confirm below.
              </AppText>
              <AppText variant="caption" style={{ marginTop: spacing.sm }}>
                Reference: {pendingReference}
              </AppText>
              <Button
                label="I have approved the payment"
                variant="secondary"
                size="sm"
                loading={loading}
                onPress={confirm}
                style={{ marginTop: spacing.md }}
              />
              <AppText variant="small" tone="muted" style={{ marginTop: spacing.sm }}>
                In production this confirmation comes from the payment provider webhook, not the app.
              </AppText>
            </Card>
          ) : (
            <Button
              label={`Pay ${formatMoney(displayPrice, currency)}`}
              icon="phone-portrait-outline"
              variant="secondary"
              loading={loading}
              onPress={pay}
              style={{ marginTop: spacing.sm }}
            />
          )}
        </>
      ) : null}

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        What you get for free
      </AppText>
      <Card>
        {FREE_FEATURES.map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <Ionicons name="ellipse" size={6} color={colors.textMuted} style={{ marginTop: 6 }} />
            <AppText variant="small" tone="muted" style={{ flex: 1, marginLeft: spacing.sm }}>
              {feature}
            </AppText>
          </View>
        ))}
      </Card>

      <AppText variant="small" tone="muted" center style={{ marginTop: spacing.lg }}>
        Subscriptions renew automatically. Cancel any time before the renewal date. Payments are processed by
        your Mobile Money operator — DHA never stores your PIN.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  planCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
});
