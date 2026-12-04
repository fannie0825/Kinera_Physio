import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DemoPlayer } from '@/components/demo-player';
import {
  AppHeader,
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  ExerciseThumb,
  Icon,
  IconButton,
  Screen,
  SectionHeader,
  Text,
} from '@/components/ui';
import {
  completedDays,
  estimatePlanMinutes,
  formatDosingLong,
  formatPainLimit,
  getExercise,
  planPainLimit,
  WEEKDAY_LETTERS,
  weekdayIndex,
} from '@/data/helpers';
import { usePatient } from '@/data/store';
import type { DayStatus, PlanItem } from '@/data/types';
import { colors, radii, spacing } from '@/theme/tokens';

function dayVisual(status: DayStatus, isToday: boolean) {
  if (isToday && status !== 'done') {
    return {
      bg: colors.primary,
      border: colors.primary,
      textColor: 'onPrimary' as const,
      iconColor: 'onPrimary' as const,
      icon: status === 'partial' ? ('schedule' as const) : ('radio-button-unchecked' as const),
    };
  }
  switch (status) {
    case 'done':
      return {
        bg: 'rgba(134, 242, 228, 0.55)',
        border: 'transparent',
        textColor: 'onSecondaryContainer' as const,
        iconColor: 'onSecondaryContainer' as const,
        icon: 'check-circle' as const,
      };
    case 'partial':
      return {
        bg: colors.warningContainer,
        border: 'rgba(180, 83, 9, 0.25)',
        textColor: 'warning' as const,
        iconColor: 'warning' as const,
        icon: 'schedule' as const,
      };
    case 'missed':
      return {
        bg: 'rgba(255, 218, 214, 0.6)',
        border: 'rgba(186, 26, 26, 0.2)',
        textColor: 'onErrorContainer' as const,
        iconColor: 'onErrorContainer' as const,
        icon: 'cancel' as const,
      };
    default:
      return {
        bg: colors.surfaceContainerLowest,
        border: colors.outlineVariantSoft,
        textColor: 'onSurfaceVariant' as const,
        iconColor: 'outline' as const,
        icon: 'radio-button-unchecked' as const,
      };
  }
}

export default function PatientOverviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = usePatient(id);
  const [demoItem, setDemoItem] = useState<PlanItem | null>(null);

  if (!patient) return null;

  const { plan } = patient;
  const todayIdx = weekdayIndex();
  const limit = planPainLimit(plan.items) ?? 3;
  const minutes = estimatePlanMinutes(plan.items);
  const statusLabel = plan.status === 'shared' ? 'Active' : plan.status === 'draft' ? 'Draft' : 'New';
  const statusTone = plan.status === 'shared' ? 'secondary' : 'neutral';

  const trend = patient.painTrend;
  const firstScore = trend[0];
  const lastScore = trend[trend.length - 1];
  const delta = trend.length >= 2 ? lastScore - firstScore : 0;
  const trendSubtitle =
    trend.length >= 2
      ? delta < 0
        ? `Down from ${firstScore}/10 in Week 1`
        : delta > 0
          ? `Up from ${firstScore}/10 in Week 1`
          : `Steady at ${lastScore}/10 since Week 1`
      : trend.length === 1
        ? `Baseline ${firstScore}/10 at intake`
        : 'No pain scores logged yet';
  const deltaBadge =
    trend.length >= 2
      ? `${delta > 0 ? '+' : ''}${Math.round(delta)} pts`
      : trend.length === 1
        ? `${firstScore}/10`
        : '—';

  return (
    <Screen
      bottomInset={false}
      gap={spacing.lg}
      header={
        <AppHeader
          brand
          right={
            <IconButton
              icon="swap-horiz"
              accessibilityLabel="Switch patient"
              onPress={() => router.replace('/patients')}
            />
          }
        />
      }>
      {/* Patient Profile Hero */}
      <Card style={styles.heroCard}>
        <View style={styles.heroTop}>
          <Avatar name={patient.name} color={patient.avatarColor} size={56} />
          <View style={styles.heroInfo}>
            <View style={styles.heroNameRow}>
              <Text variant="headlineMd" accessibilityRole="header" style={styles.heroName} numberOfLines={1}>
                {patient.name}
              </Text>
              <Badge label={statusLabel} tone={statusTone} />
            </View>
            <Text variant="bodySm" color="onSurfaceVariant">
              {plan.title} • Week {plan.week} of {plan.totalWeeks}
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statTile}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Adherence
            </Text>
            <Text variant="monoMd" color="secondary">
              {patient.adherence}%
            </Text>
          </View>
          <View style={styles.statTile}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Avg Pain
            </Text>
            <Text variant="monoMd">
              {patient.avgPain}/10
            </Text>
          </View>
          <View style={styles.statTile}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Pain Limit
            </Text>
            <Text variant="monoMd" color="warning">
              ≤ {limit}/10
            </Text>
          </View>
        </View>

        {patient.precaution ? (
          <View style={styles.precautionPill}>
            <Icon name="warning" size={16} color="onErrorContainer" />
            <Text variant="labelSm" color="onErrorContainer" style={{ flex: 1 }}>
              {patient.precaution}
            </Text>
          </View>
        ) : null}
      </Card>

      {plan.hasUnsharedChanges && plan.items.length > 0 ? (
        <Banner
          tone="info"
          title="Unpublished plan edits"
          message="Share the updated plan so your patient sees the latest dosing."
          action={
            <Button
              label="Share"
              size="sm"
              onPress={() => router.push(`/patients/${patient.id}/share`)}
            />
          }
        />
      ) : null}

      {/* Daily Schedule */}
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <Text variant="titleMd" accessibilityRole="header">
            Daily Schedule
          </Text>
          <Text variant="monoSm" color="secondary">
            {completedDays(patient.weekLog)}/7 days completed
          </Text>
        </View>
        <View style={styles.weekGrid}>
          {WEEKDAY_LETTERS.map((letter, idx) => {
            const st = patient.weekLog[idx] ?? 'pending';
            const vis = dayVisual(st, idx === todayIdx);
            return (
              <View
                key={`${letter}-${idx}`}
                accessible
                accessibilityLabel={`${letter}: ${st}`}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: vis.bg,
                    borderColor: vis.border,
                    borderWidth: vis.border === 'transparent' ? 0 : 1,
                  },
                ]}>
                <Text variant="labelSm" color={vis.textColor}>
                  {letter}
                </Text>
                <Icon name={vis.icon} size={16} color={vis.iconColor} />
              </View>
            );
          })}
        </View>
      </View>

      {/* Pain Trend (VAS) */}
      <Card style={styles.trendCard}>
        <View style={styles.trendHeader}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMd" accessibilityRole="header">
              Pain Trend (VAS)
            </Text>
            <Text variant="bodySm" color="onSurfaceVariant">
              {trendSubtitle}
            </Text>
          </View>
          <Badge label={deltaBadge} tone={delta <= 0 ? 'secondary' : 'warning'} mono />
        </View>

        {trend.length > 0 ? (
          <View style={styles.chartWrap}>
            {trend.map((score, i) => {
              const isLast = i === trend.length - 1;
              const barPct = Math.max(12, Math.min(100, (score / 10) * 100));
              return (
                <View key={`w-${i}`} style={styles.chartCol}>
                  <Text variant="monoSm" color={isLast ? 'primary' : 'onSurfaceVariant'}>
                    {score}
                  </Text>
                  <View style={styles.chartTrack}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: `${barPct}%`,
                          backgroundColor: isLast ? colors.primary : colors.secondary,
                        },
                      ]}
                    />
                  </View>
                  <Text variant="monoSm" color={isLast ? 'primary' : 'onSurfaceVariant'}>
                    W{i + 1}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}
      </Card>

      {/* Active Plan */}
      <View style={styles.section}>
        <SectionHeader
          title={`Active Plan (${plan.items.length})`}
          subtitle={
            plan.items.length > 0
              ? `${plan.sessionsPerDay}× daily • ~${minutes} min total`
              : 'No exercises prescribed yet'
          }
          action={
            <Button
              label="Edit plan"
              icon="edit-note"
              variant="primary"
              size="md"
              onPress={() => router.push(`/patients/${patient.id}/builder`)}
            />
          }
        />

        {plan.items.length === 0 ? (
          <Card style={styles.emptyPlan}>
            <Text variant="titleMd">Start {patient.name}’s plan</Text>
            <Text variant="bodySm" color="onSurfaceVariant">
              Apply a clinical protocol template or build an exercise plan from the library.
            </Text>
            <View style={styles.emptyActions}>
              <Button
                label="Browse templates"
                size="md"
                onPress={() => router.push(`/patients/${patient.id}/templates`)}
                style={{ flex: 1 }}
              />
              <Button
                label="Open builder"
                variant="tonal"
                size="md"
                onPress={() => router.push(`/patients/${patient.id}/builder`)}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        ) : (
          <View style={styles.exerciseList}>
            {plan.items.map((item) => {
              const ex = getExercise(item.exerciseId);
              return (
                <Card key={item.id} style={styles.exerciseCard}>
                  <View style={styles.exerciseTop}>
                    <ExerciseThumb
                      exerciseId={item.exerciseId}
                      onPress={() => setDemoItem(item)}
                    />
                    <View style={styles.exerciseDetails}>
                      <View style={styles.exerciseTitleRow}>
                        <Text variant="titleMd" style={{ flex: 1 }} numberOfLines={1}>
                          {ex.name}
                        </Text>
                        <Badge
                          label={item.progression ?? item.schedule}
                          tone={item.progression ? 'secondary' : 'neutral'}
                        />
                      </View>
                      <Text variant="monoSm" color="primary">
                        {formatDosingLong(item.dosing)}
                      </Text>
                      <Text variant="labelSm" color="warning">
                        Pain limit: {formatPainLimit(item.dosing.painLimit)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cueWell}>
                    <Text variant="bodySm" color="onSurface">
                      <Text variant="labelSm" color="onSurfaceVariant">
                        Form cue:{' '}
                      </Text>
                      {item.cue}
                    </Text>
                    {item.patientNote ? (
                      <Text variant="bodySm" color="onSurfaceVariant">
                        <Text variant="labelSm" color="secondary">
                          Patient note:{' '}
                        </Text>
                        {item.patientNote}
                      </Text>
                    ) : null}
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </View>

      <DemoPlayer
        exerciseId={demoItem?.exerciseId ?? null}
        dosing={demoItem?.dosing}
        cue={demoItem?.cue}
        onClose={() => setDemoItem(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  heroNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  heroName: {
    flex: 1,
    minWidth: 0,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  precautionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    borderRadius: radii.md,
    backgroundColor: 'rgba(255, 218, 214, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dayPill: {
    flex: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  trendCard: {
    gap: spacing.sm,
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    height: 112,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    height: '100%',
  },
  chartTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 32,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  chartBar: {
    width: '100%',
    borderRadius: radii.sm,
  },
  exerciseList: {
    gap: spacing.md,
  },
  exerciseCard: {
    gap: spacing.md,
  },
  exerciseTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  exerciseDetails: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  exerciseTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  cueWell: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  emptyPlan: {
    gap: spacing.sm,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
