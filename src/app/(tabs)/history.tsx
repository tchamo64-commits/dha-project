import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { BmiChart } from '@/components/health/BmiChart';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { getAdviceHistory, getLatestAdvice } from '@/services/advice.service';
import { getBmiHistory } from '@/services/health.service';
import { formatDate, formatRelative } from '@/utils/format';
import { spacing } from '@/constants/theme';
import type { AdviceRecord, BmiRecord } from '@/types';

/** FR-027 / FR-028: BMI and advice history. Free users see the last 5 entries. */
export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, health, isPremium } = useAuth();

  const [records, setRecords] = useState<BmiRecord[]>([]);
  const [advice, setAdvice] = useState<AdviceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bmi, adviceRecords] = await Promise.all([
        getBmiHistory(user.uid, 30),
        getAdviceHistory(user.uid, 20),
      ]);
      setRecords(bmi);
      setAdvice(adviceRecords);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  useEffect(() => {
    if (health && !records.length) void getLatestAdvice(health.userId);
  }, [health, records.length]);

  const visibleRecords = isPremium ? records : records.slice(0, 5);
  const visibleAdvice = isPremium ? advice : advice.slice(0, 3);

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="h1">History</AppText>
        <AppText variant="caption" tone="muted">
          Track how your BMI and advice evolve
        </AppText>
      </View>

      <Card>
        <View style={styles.cardHeader}>
          <AppText variant="h3">BMI trend</AppText>
          {records[0] ? <Badge label={`Latest ${records[0].bmi}`} tone="accent" /> : null}
        </View>
        <View style={{ marginTop: spacing.md }}>
          <BmiChart records={records} />
        </View>
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Weight log
      </AppText>

      {visibleRecords.length === 0 ? (
        <EmptyState
          icon="analytics-outline"
          title={loading ? 'Loading your history…' : 'No entries yet'}
          message="Log your weight to start building a trend line."
          actionLabel="Log weight"
          onAction={() => router.push('/log-weight')}
        />
      ) : (
        visibleRecords.map((record) => (
          <Card key={record.id ?? record.recordedAt} style={{ marginBottom: spacing.sm }}>
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="scale-outline" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong">{record.weight} kg</AppText>
                <AppText variant="small" tone="muted">
                  {formatDate(record.recordedAt)} · height {record.height} cm
                </AppText>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <AppText variant="metricSmall">{record.bmi}</AppText>
                <AppText variant="small" tone="muted">
                  {record.bmiClassification}
                </AppText>
              </View>
            </View>
          </Card>
        ))
      )}

      {!isPremium && records.length > 5 ? (
        <Card style={{ marginBottom: spacing.sm }} accentColor={colors.secondary}>
          <AppText variant="bodyStrong">You have {records.length} entries</AppText>
          <AppText variant="small" tone="muted" style={{ marginTop: spacing.xs }}>
            Free accounts keep the 5 most recent entries in view. Premium unlocks the full history and
            trend insights.
          </AppText>
          <Button
            label="Unlock full history"
            variant="secondary"
            size="sm"
            onPress={() => router.push('/subscription')}
            style={{ marginTop: spacing.md }}
          />
        </Card>
      ) : null}

      <AppText variant="h3" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Advice received
      </AppText>

      {visibleAdvice.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No advice yet"
          message="Generate advice from the Advice tab and it will be archived here."
          actionLabel="Go to advice"
          onAction={() => router.push('/(tabs)/advice')}
        />
      ) : (
        visibleAdvice.map((record) => (
          <Card key={record.adviceId} style={{ marginBottom: spacing.sm }}>
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
                <Ionicons name="document-text-outline" size={16} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong">
                  {record.bmiCategory} · BMI {record.bmi}
                </AppText>
                <AppText variant="small" tone="muted">
                  {record.region} · {formatRelative(record.createdAt)}
                </AppText>
              </View>
              <Badge
                label={record.aiGenerated ? 'AI' : 'Rules'}
                tone="neutral"
              />
            </View>
            <AppText variant="small" tone="muted" style={{ marginTop: spacing.sm }} numberOfLines={2}>
              {record.feedingAdvice[0]}
            </AppText>
          </Card>
        ))
      )}

      {!isPremium && advice.length > 3 ? (
        <AppText variant="small" tone="muted" center style={{ marginTop: spacing.md }}>
          Showing 3 of {advice.length} advice records · premium keeps them all.
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: spacing.lg, paddingBottom: spacing.lg },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
});
