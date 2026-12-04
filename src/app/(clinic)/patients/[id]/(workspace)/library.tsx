import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DemoPlayer } from '@/components/demo-player';
import {
  AppHeader,
  Button,
  Card,
  Chip,
  Divider,
  ExerciseThumb,
  IconButton,
  Screen,
  SearchBar,
  Text,
} from '@/components/ui';
import { firstName, formatDosingMedium, formatPainLimit } from '@/data/helpers';
import { EXERCISES } from '@/data/seed';
import { useAppStore, usePatient } from '@/data/store';
import type { ExerciseTag } from '@/data/types';
import { spacing } from '@/theme/tokens';

const FILTER_TAGS: ExerciseTag[] = [
  'Lumbar',
  'Core Stability',
  'Hip',
  'Bodyweight',
  'Shoulder',
  'Cervical',
  'Knee',
  'Mobility',
  'Band',
];

export default function ExerciseLibraryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = usePatient(id);
  const addExerciseToPlan = useAppStore((s) => s.addExerciseToPlan);
  const removePlanItem = useAppStore((s) => s.removePlanItem);

  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<ExerciseTag[]>([]);
  const [demoId, setDemoId] = useState<string | null>(null);

  const exercises = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (selectedTags.length > 0 && !selectedTags.some((tag) => ex.tags.includes(tag))) {
        return false;
      }
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.summary.toLowerCase().includes(q) ||
        ex.defaultCue.toLowerCase().includes(q) ||
        ex.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, selectedTags]);

  if (!patient) return null;

  const { plan } = patient;

  const toggleTag = (tag: ExerciseTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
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
          <Text variant="labelMd" style={styles.footerCount}>
            {plan.items.length} {plan.items.length === 1 ? 'exercise' : 'exercises'} in plan
          </Text>
          <Button
            label="Review in builder"
            trailingIcon="arrow-forward"
            size="md"
            onPress={() => router.replace(`/patients/${patient.id}/builder`)}
          />
        </View>
      }>
      {/* Title & Filters */}
      <View style={styles.topSection}>
        <View>
          <Text variant="headlineMd" accessibilityRole="header">
            Exercise Library
          </Text>
          <Text variant="bodySm" color="onSurfaceVariant">
            Adding to {patient.name} • {plan.title}
          </Text>
        </View>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search exercises, joints, or bands..."
          trailing={
            selectedTags.length > 0 ? (
              <IconButton
                icon="filter-alt-off"
                variant="plain"
                size={32}
                color="primary"
                accessibilityLabel="Clear tag filters"
                onPress={() => setSelectedTags([])}
              />
            ) : undefined
          }
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          <Chip
            label="All"
            selected={selectedTags.length === 0}
            onPress={() => setSelectedTags([])}
          />
          {FILTER_TAGS.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              selected={selectedTags.includes(tag)}
              onPress={() => toggleTag(tag)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Exercise Cards */}
      {exercises.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleMd">No matching exercises</Text>
          <Text variant="bodySm" color="onSurfaceVariant">
            Try clearing your search or tag filters.
          </Text>
        </Card>
      ) : (
        <View style={styles.list}>
          {exercises.map((ex) => {
            const inPlan = plan.items.find((i) => i.exerciseId === ex.id);
            return (
              <Card
                key={ex.id}
                highlighted={!!inPlan}
                style={styles.card}>
                <View style={styles.cardTop}>
                  <ExerciseThumb
                    exerciseId={ex.id}
                    onPress={() => setDemoId(ex.id)}
                  />
                  <View style={styles.cardInfo}>
                    <Text variant="titleMd" numberOfLines={1}>
                      {ex.name}
                    </Text>
                    <Text variant="monoSm" color="primary">
                      {formatDosingMedium(ex.defaultDosing)}
                    </Text>
                    <Text variant="bodySm" color="onSurfaceVariant">
                      {ex.summary} • {formatPainLimit(ex.defaultDosing.painLimit)}
                    </Text>
                  </View>
                </View>

                <Divider />

                <View style={styles.cardBottom}>
                  {inPlan ? (
                    <Text variant="labelSm" color="secondary" style={styles.cueText} numberOfLines={1}>
                      In {firstName(patient.name)}’s Week {plan.week} plan
                    </Text>
                  ) : (
                    <Text variant="bodySm" color="onSurfaceVariant" style={styles.cueText} numberOfLines={1}>
                      Default cue: {ex.defaultCue}
                    </Text>
                  )}

                  {inPlan ? (
                    <Button
                      label="Added"
                      icon="check"
                      variant="secondary"
                      size="sm"
                      onPress={() => removePlanItem(patient.id, inPlan.id)}
                    />
                  ) : (
                    <Button
                      label="Add"
                      icon="add"
                      variant="tonal"
                      size="sm"
                      onPress={() => addExerciseToPlan(patient.id, ex.id)}
                    />
                  )}
                </View>
              </Card>
            );
          })}
        </View>
      )}

      <DemoPlayer exerciseId={demoId} onClose={() => setDemoId(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topSection: {
    gap: spacing.sm,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: 2,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cueText: {
    flex: 1,
    minWidth: 0,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  footerCount: {
    flex: 1,
  },
  emptyCard: {
    gap: spacing.xs,
  },
});
