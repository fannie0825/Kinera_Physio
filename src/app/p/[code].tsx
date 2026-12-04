import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DemoPlayer } from '@/components/demo-player';
import {
  AppHeader,
  Badge,
  Banner,
  BrandMark,
  Button,
  Card,
  ExerciseThumb,
  Icon,
  IconButton,
  Screen,
  Text,
} from '@/components/ui';
import {
  completedToday,
  formatDosingLong,
  formatDuration,
  formatPainLimit,
  getExercise,
  planPainLimit,
  shortName,
  todaysCheckIn,
} from '@/data/helpers';
import { CLINICIAN, useAppStore, usePatientByCode } from '@/data/store';
import type { PlanItem } from '@/data/types';
import { colors, MAX_CONTENT_WIDTH, radii, shadows, spacing } from '@/theme/tokens';

const VAS_OPTIONS = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
] as const;

export default function PatientDailyPlanScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const patient = usePatientByCode(code);
  const toggleExerciseDone = useAppStore((s) => s.toggleExerciseDone);
  const submitCheckIn = useAppStore((s) => s.submitCheckIn);
  const signOut = useAppStore((s) => s.signOut);

  const [demoItem, setDemoItem] = useState<PlanItem | null>(null);
  const existingCheckIn = patient ? todaysCheckIn(patient) : undefined;
  const [selectedPain, setSelectedPain] = useState<number | null>(null);
  const [editingCheckIn, setEditingCheckIn] = useState(false);

  if (!patient || patient.plan.status !== 'shared') {
    return (
      <Screen header={<AppHeader brand />}>
        <Card style={styles.notFoundCard}>
          <Text variant="headlineMd" accessibilityRole="header">
            Plan link unavailable
          </Text>
          <Text variant="bodyMd" color="onSurfaceVariant">
            This plan code could not be found or hasn’t been shared by your physiotherapist yet.
          </Text>
          <Button
            label="Back to sign in"
            fullWidth
            onPress={() => {
              signOut();
              router.replace('/');
            }}
          />
        </Card>
      </Screen>
    );
  }

  const { plan } = patient;
  const doneIds = completedToday(patient);
  const total = plan.items.length;
  const limit = planPainLimit(plan.items) ?? 3;
  const progressPct = total ? Math.round((doneIds.length / total) * 100) : 0;
  const effectivePain = selectedPain ?? existingCheckIn?.pain ?? null;
  const showSentBanner = !!existingCheckIn && !editingCheckIn;

  const handleExit = () => {
    signOut();
    router.replace('/');
  };

  const handleSubmitCheckIn = () => {
    if (effectivePain === null) return;
    submitCheckIn(patient.id, effectivePain);
    setEditingCheckIn(false);
  };

  return (
    <Screen
      gap={spacing.lg}
      header={
        <View style={styles.portalHeader}>
          <View style={styles.portalHeaderInner}>
            <View style={styles.portalBrand}>
              <BrandMark size={32} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="titleMd" numberOfLines={1}>
                  Your Week {plan.week} Plan
                </Text>
                <Text variant="labelSm" color="onSurfaceVariant" numberOfLines={1}>
                  By {CLINICIAN.displayName}, {CLINICIAN.credentials}
                </Text>
              </View>
            </View>
            <View style={styles.portalRight}>
              <Badge label={shortName(patient.name)} tone="secondary" />
              <IconButton
                icon="logout"
                size={34}
                accessibilityLabel="Exit plan"
                onPress={handleExit}
              />
            </View>
          </View>
        </View>
      }>
      {/* Daily Progress & Clinician Note */}
      <Card style={styles.progressCard}>
        <View style={styles.progressTop}>
          <Text variant="monoMd" color="secondary" style={{ flex: 1 }}>
            {doneIds.length} of {total} completed today
          </Text>
          <Badge label={`Stop if pain > ${limit}/10`} tone="warning" icon="warning" />
        </View>

        <View
          style={styles.progressTrack}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: total, now: doneIds.length }}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        {plan.noteForPatient ? (
          <View style={styles.noteWell}>
            <Text variant="labelSm" color="primary">
              Note from {CLINICIAN.displayName}
            </Text>
            <Text variant="bodySm">{plan.noteForPatient}</Text>
          </View>
        ) : null}
      </Card>

      {total > 0 && doneIds.length === total ? (
        <Banner
          tone="success"
          title="All exercises completed today"
          message="Nice work—log your peak pain score below before wrapping up."
        />
      ) : null}

      {/* Today's Exercises */}
      <View style={styles.section}>
        <Text variant="headlineMd" accessibilityRole="header">
          Today’s Exercises
        </Text>

        <View style={styles.exercisesList}>
          {plan.items.map((item) => {
            const ex = getExercise(item.exerciseId);
            const isDone = doneIds.includes(item.id);
            return (
              <Card
                key={item.id}
                padded={false}
                highlighted={isDone}
                style={[styles.exerciseCard, isDone ? styles.exerciseCardDone : null]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Watch ${ex.name} demo video, ${formatDuration(ex.videoSeconds)}`}
                  onPress={() => setDemoItem(item)}
                  style={styles.demoBanner}>
                  <ExerciseThumb
                    exerciseId={item.exerciseId}
                    width={360}
                    height={140}
                    showDuration={false}
                    showPlayButton
                    style={styles.demoThumb}
                  />
                  <View style={styles.demoPill}>
                    <Icon name="play-arrow" size={16} color="inverseOnSurface" />
                    <Text variant="labelMd" color="inverseOnSurface">
                      Watch demo • {formatDuration(ex.videoSeconds)}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.exerciseBody}>
                  <View style={styles.exerciseTitleRow}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="titleMd">{ex.name}</Text>
                      <Text variant="monoSm" color="primary">
                        {formatDosingLong(item.dosing)}
                      </Text>
                    </View>
                    <Badge label={formatPainLimit(item.dosing.painLimit)} tone="warning" mono />
                  </View>

                  <Text variant="bodySm" color="onSurfaceVariant">
                    Form cue: {item.cue}
                  </Text>

                  <Button
                    label={isDone ? 'Completed' : 'Mark done'}
                    icon={isDone ? 'check-box' : 'check-box-outline-blank'}
                    variant={isDone ? 'secondary' : 'tonal'}
                    size="lg"
                    fullWidth
                    onPress={() => toggleExerciseDone(patient.id, item.id)}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      </View>

      {/* Daily Pain Check-In */}
      <Card style={styles.checkInCard}>
        <View style={{ gap: 2 }}>
          <Text variant="titleMd" accessibilityRole="header">
            How did today feel?
          </Text>
          <Text variant="bodySm" color="onSurfaceVariant">
            Log your peak pain score (0 = none, 10 = severe)
          </Text>
        </View>

        <View style={styles.vasGrid} accessibilityRole="radiogroup" aria-label="Pain score">
          {VAS_OPTIONS.map((opt) => {
            const selected = effectivePain === opt.value;
            const aboveLimit = opt.value > limit;
            return (
              <Pressable
                key={opt.label}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`Pain score ${opt.label}`}
                onPress={() => {
                  setSelectedPain(opt.value);
                  if (existingCheckIn) setEditingCheckIn(true);
                }}
                style={[
                  styles.vasButton,
                  selected
                    ? [
                        aboveLimit ? styles.vasSelectedWarn : styles.vasSelected,
                        shadows.sm,
                      ]
                    : styles.vasIdle,
                ]}>
                <Text
                  variant="monoSm"
                  color={
                    selected
                      ? 'onSecondary'
                      : opt.value >= 5
                        ? 'error'
                        : aboveLimit
                          ? 'warning'
                          : 'onSurface'
                  }>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {effectivePain !== null && effectivePain > limit ? (
          <Banner
            tone="warning"
            title="Above your pain limit"
            message={`Pause remaining exercises above VAS ${limit}/10 and let ${CLINICIAN.displayName} know.`}
          />
        ) : null}

        {showSentBanner && existingCheckIn ? (
          <Banner
            tone="success"
            title={`Check-in sent to ${CLINICIAN.displayName}`}
            message={`Logged peak pain: VAS ${existingCheckIn.pain >= 5 ? '5+' : existingCheckIn.pain}/10 today.`}
            action={
              <Button
                label="Edit"
                variant="outline"
                size="sm"
                onPress={() => setEditingCheckIn(true)}
              />
            }
          />
        ) : (
          <Button
            label="Submit today’s check-in"
            icon="send"
            fullWidth
            disabled={effectivePain === null}
            onPress={handleSubmitCheckIn}
          />
        )}
      </Card>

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
  notFoundCard: {
    gap: spacing.md,
  },
  portalHeader: {
    backgroundColor: 'rgba(246, 248, 252, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariantFaint,
    paddingHorizontal: spacing.page,
    paddingVertical: 12,
  },
  portalHeaderInner: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  portalBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  portalRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  progressCard: {
    gap: spacing.sm,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  progressTrack: {
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerHigh,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
    borderRadius: radii.full,
  },
  noteWell: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  section: {
    gap: spacing.md,
  },
  exercisesList: {
    gap: spacing.md,
  },
  exerciseCard: {
    overflow: 'hidden',
  },
  exerciseCardDone: {
    borderColor: colors.secondary,
  },
  demoBanner: {
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariantFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoThumb: {
    width: '100%',
    borderRadius: 0,
    borderWidth: 0,
  },
  demoPill: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radii.md,
    backgroundColor: 'rgba(47, 48, 55, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  exerciseBody: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  exerciseTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  checkInCard: {
    gap: spacing.md,
  },
  vasGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  vasButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radii.md,
  },
  vasIdle: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
  },
  vasSelected: {
    backgroundColor: colors.secondary,
  },
  vasSelectedWarn: {
    backgroundColor: colors.warning,
  },
});
