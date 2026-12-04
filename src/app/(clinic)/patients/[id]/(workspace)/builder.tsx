import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DemoPlayer } from '@/components/demo-player';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  Chip,
  ExerciseThumb,
  Icon,
  IconButton,
  Screen,
  Stepper,
  Text,
  TextField,
} from '@/components/ui';
import { formatDosingShort, formatPainLimit, getExercise } from '@/data/helpers';
import { useAppStore, usePatient } from '@/data/store';
import type { PlanItem } from '@/data/types';
import { colors, radii, spacing } from '@/theme/tokens';

const QUICK_PROTOCOLS = [
  { id: 'mcgill-big-3', label: 'McGill Big 3', icon: 'bolt' as const },
  { id: 'lumbar-anti-rotation', label: 'Lumbar Anti-Rotation' },
  { id: 'hip-mobility', label: 'Hip Mobility' },
] as const;

export default function PlanBuilderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = usePatient(id);
  const updateDosing = useAppStore((s) => s.updateDosing);
  const updatePlanItem = useAppStore((s) => s.updatePlanItem);
  const removePlanItem = useAppStore((s) => s.removePlanItem);
  const applyTemplate = useAppStore((s) => s.applyTemplate);
  const saveDraft = useAppStore((s) => s.saveDraft);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingCueId, setEditingCueId] = useState<string | null>(null);
  const [demoItem, setDemoItem] = useState<PlanItem | null>(null);
  const [appliedLabel, setAppliedLabel] = useState<string | null>(null);
  const [savedDraft, setSavedDraft] = useState(false);

  if (!patient) return null;

  const { plan } = patient;
  const activeId =
    expandedId && plan.items.some((i) => i.id === expandedId)
      ? expandedId
      : (plan.items[0]?.id ?? null);

  const handleQuickApply = (tplId: string, label: string) => {
    applyTemplate(patient.id, tplId);
    setAppliedLabel(`Added ${label} exercises`);
    setTimeout(() => setAppliedLabel(null), 2200);
  };

  const handleSaveDraft = () => {
    saveDraft(patient.id);
    setSavedDraft(true);
    setTimeout(() => setSavedDraft(false), 2000);
  };

  return (
    <Screen
      bottomInset={false}
      gap={spacing.md}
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
      }
      footer={
        <View style={styles.footerRow}>
          <Button
            label={savedDraft ? 'Draft saved' : 'Save draft'}
            variant="outline"
            onPress={handleSaveDraft}
            style={{ flex: 1 }}
          />
          <Button
            label={`Publish Week ${plan.week}`}
            icon="send"
            disabled={plan.items.length === 0}
            onPress={() => router.push(`/patients/${patient.id}/share`)}
            style={{ flex: 1.5 }}
          />
        </View>
      }>
      {/* Title & Context */}
      <View style={styles.titleSection}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text variant="headlineMd" accessibilityRole="header">
              Week {plan.week} Plan Builder
            </Text>
            <Text variant="bodySm" color="onSurfaceVariant">
              For {patient.name} • {plan.title}
            </Text>
          </View>
          <Badge label={`${plan.items.length} exercises`} tone="primary" mono />
        </View>

        {/* Quick-Apply Clinical Protocols */}
        <View style={styles.quickSection}>
          <View style={styles.quickHeader}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Quick-apply clinical protocols
            </Text>
            {appliedLabel ? (
              <Text variant="labelSm" color="secondary">
                {appliedLabel}
              </Text>
            ) : null}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickChips}>
            {QUICK_PROTOCOLS.map((proto, index) => (
              <Chip
                key={proto.id}
                label={proto.label}
                icon={'icon' in proto ? proto.icon : undefined}
                tone="secondary"
                selected={index === 0}
                onPress={() => handleQuickApply(proto.id, proto.label)}
              />
            ))}
            <Chip
              label="All templates"
              icon="tune"
              onPress={() => router.push(`/patients/${patient.id}/templates`)}
            />
          </ScrollView>
        </View>
      </View>

      {/* Prescribed Exercise Cards */}
      {plan.items.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleMd">Plan is empty</Text>
          <Text variant="bodySm" color="onSurfaceVariant">
            Pick a protocol template above or add exercises from the library.
          </Text>
          <Button
            label="Browse protocol templates"
            variant="tonal"
            size="md"
            onPress={() => router.push(`/patients/${patient.id}/templates`)}
          />
        </Card>
      ) : (
        <View style={styles.cardsList}>
          {plan.items.map((item) => {
            const ex = getExercise(item.exerciseId);
            const isExpanded = item.id === activeId;
            const isEditingCue = item.id === editingCueId;

            if (!isExpanded) {
              return (
                <Card
                  key={item.id}
                  onPress={() => setExpandedId(item.id)}
                  accessibilityLabel={`Expand ${ex.name} dosing`}
                  style={styles.card}>
                  <View style={styles.collapsedHeader}>
                    <ExerciseThumb
                      exerciseId={item.exerciseId}
                      width={64}
                      height={48}
                      showDuration={false}
                      onPress={() => setDemoItem(item)}
                    />
                    <View style={styles.collapsedInfo}>
                      <Text variant="titleMd" numberOfLines={1}>
                        {ex.name}
                      </Text>
                      <Text variant="monoSm" color="primary">
                        {formatDosingShort(item.dosing)} • {formatPainLimit(item.dosing.painLimit)}
                      </Text>
                    </View>
                    <IconButton
                      icon="tune"
                      accessibilityLabel={`Expand ${ex.name} dosing`}
                      onPress={() => setExpandedId(item.id)}
                    />
                  </View>
                  <Text variant="bodySm" color="onSurfaceVariant" numberOfLines={2}>
                    Cue: {item.cue} Schedule: {item.schedule}.
                  </Text>
                </Card>
              );
            }

            return (
              <Card key={item.id} highlighted style={styles.card}>
                <View style={styles.expandedHeader}>
                  <View style={styles.expandedLeft}>
                    <ExerciseThumb
                      exerciseId={item.exerciseId}
                      width={68}
                      height={50}
                      showDuration={false}
                      onPress={() => setDemoItem(item)}
                    />
                    <View style={styles.collapsedInfo}>
                      <Text variant="titleMd" numberOfLines={1}>
                        {ex.name}
                      </Text>
                      <Text variant="bodySm" color="onSurfaceVariant" numberOfLines={1}>
                        {item.schedule}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.expandedRight}>
                    {item.progression ? (
                      <Badge label={item.progression} tone="secondary" />
                    ) : null}
                    <IconButton
                      icon="delete-outline"
                      variant="plain"
                      color="error"
                      size={32}
                      accessibilityLabel={`Remove ${ex.name}`}
                      onPress={() => removePlanItem(patient.id, item.id)}
                    />
                  </View>
                </View>

                <View style={styles.steppersGrid}>
                  <Stepper
                    label="Sets"
                    unit="sets"
                    min={1}
                    max={10}
                    value={item.dosing.sets}
                    onChange={(sets) => updateDosing(patient.id, item.id, { sets })}
                    style={styles.stepperCell}
                  />
                  <Stepper
                    label="Reps"
                    unit="reps"
                    min={1}
                    max={30}
                    value={item.dosing.reps}
                    onChange={(reps) => updateDosing(patient.id, item.id, { reps })}
                    style={styles.stepperCell}
                  />
                  <Stepper
                    label={item.dosing.timeMode === 'tempo' ? 'Tempo' : 'Hold'}
                    unit={item.dosing.timeMode === 'tempo' ? 'tempo seconds' : 'hold seconds'}
                    min={0}
                    max={60}
                    value={item.dosing.seconds}
                    format={(v) => `${v}s`}
                    onChange={(seconds) => updateDosing(patient.id, item.id, { seconds })}
                    style={styles.stepperCell}
                  />
                  <Stepper
                    label="VAS ≤"
                    unit="VAS pain limit"
                    min={0}
                    max={10}
                    value={item.dosing.painLimit}
                    invalid={item.dosing.painLimit > 5}
                    onChange={(painLimit) => updateDosing(patient.id, item.id, { painLimit })}
                    style={styles.stepperCell}
                  />
                </View>

                <View style={styles.cueWell}>
                  <View style={styles.cueHeader}>
                    <Text variant="labelSm" color="onSurfaceVariant">
                      Form cue & patient note
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setEditingCueId(isEditingCue ? null : item.id)}
                      hitSlop={8}>
                      <Text variant="labelSm" color="primary">
                        {isEditingCue ? 'Done' : 'Edit cue'}
                      </Text>
                    </Pressable>
                  </View>
                  {isEditingCue ? (
                    <TextField
                      multiline
                      value={item.cue}
                      accessibilityLabel={`Form cue for ${ex.name}`}
                      onChangeText={(cue) => updatePlanItem(patient.id, item.id, { cue })}
                    />
                  ) : (
                    <Text variant="bodySm">{item.cue}</Text>
                  )}
                  {item.patientNote ? (
                    <Text variant="bodySm" color="secondary">
                      Patient note: {item.patientNote}
                    </Text>
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* Dashed Add Exercise Trigger */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add exercise from library"
        onPress={() => router.push(`/patients/${patient.id}/library`)}
        style={({ pressed }) => [
          styles.addTrigger,
          pressed ? { backgroundColor: colors.surfaceContainerLow } : null,
        ]}>
        <Icon name="add-circle" size={20} color="primary" />
        <Text variant="labelLg" color="primary">
          Add exercise from library
        </Text>
      </Pressable>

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
  titleSection: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  quickSection: {
    gap: spacing.xs,
  },
  quickHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickChips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: 2,
  },
  cardsList: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  collapsedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  collapsedInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  expandedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  expandedRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  steppersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stepperCell: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  cueWell: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  cueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant,
    backgroundColor: 'rgba(244, 242, 252, 0.6)',
    padding: spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyCard: {
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
});
