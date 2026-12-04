import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppHeader,
  Badge,
  Button,
  Card,
  Chip,
  Divider,
  Screen,
  SearchBar,
  Text,
} from '@/components/ui';
import { formatPainLimit, getExercise } from '@/data/helpers';
import { TEMPLATES } from '@/data/seed';
import { useAppStore, usePatient } from '@/data/store';
import type { ProtocolTemplate, Region } from '@/data/types';
import { colors, radii, spacing } from '@/theme/tokens';

const AVAILABLE_REGIONS = Array.from(new Set(TEMPLATES.map((t) => t.region))) as Region[];

export default function ProtocolTemplatesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = usePatient(id);
  const applyTemplate = useAppStore((s) => s.applyTemplate);
  const startBlankPlan = useAppStore((s) => s.startBlankPlan);

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | Region>('All');

  const isRecommended = (tpl: ProtocolTemplate) => {
    if (!patient) return false;
    const hay = `${patient.condition} ${patient.plan.title}`.toLowerCase();
    return hay.includes(tpl.region.toLowerCase());
  };

  const templates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (regionFilter !== 'All' && t.region !== regionFilter) return false;
      if (!q) return true;
      const exerciseNames = t.exerciseIds.map((eid) => getExercise(eid).name.toLowerCase()).join(' ');
      return (
        t.name.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q) ||
        exerciseNames.includes(q)
      );
    }).sort((a, b) => {
      const aRec = isRecommended(a) ? 0 : 1;
      const bRec = isRecommended(b) ? 0 : 1;
      return aRec - bRec;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, regionFilter, patient?.condition, patient?.plan.title]);

  if (!patient) return null;

  const subtitle = `For ${patient.name} • ${
    patient.plan.items.length === 0 ? 'New intake' : patient.plan.title
  }`;

  const applyAndGo = (templateId: string, replace: boolean) => {
    applyTemplate(patient.id, templateId, { replace });
    router.replace(`/patients/${patient.id}/builder`);
  };

  const handleUseTemplate = (templateId: string) => {
    if (patient.plan.items.length === 0) {
      applyAndGo(templateId, true);
      return;
    }
    if (Platform.OS === 'web') {
      const confirmed =
        typeof window === 'undefined' ||
        window.confirm(`Replace ${patient.name}'s existing ${patient.plan.items.length} exercises with this protocol?`);
      if (confirmed) applyAndGo(templateId, true);
      return;
    }
    Alert.alert(
      'Apply protocol template',
      `${patient.name} already has ${patient.plan.items.length} exercises in this plan.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add to plan', onPress: () => applyAndGo(templateId, false) },
        { text: 'Replace plan', style: 'destructive', onPress: () => applyAndGo(templateId, true) },
      ],
    );
  };

  return (
    <Screen
      header={<AppHeader onBack title="Protocol Templates" subtitle={subtitle} />}
      footer={
        <Button
          label="Start blank plan"
          icon="add"
          variant="outline"
          fullWidth
          onPress={() => {
            startBlankPlan(patient.id);
            router.replace(`/patients/${patient.id}/builder`);
          }}
        />
      }>
      <View style={styles.searchSection}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search clinical protocols..."
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          <Chip
            label="All"
            selected={regionFilter === 'All'}
            onPress={() => setRegionFilter('All')}
          />
          {AVAILABLE_REGIONS.map((region) => (
            <Chip
              key={region}
              label={region}
              selected={regionFilter === region}
              onPress={() => setRegionFilter(region)}
            />
          ))}
        </ScrollView>
      </View>

      {templates.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleMd">No matching templates</Text>
          <Text variant="bodySm" color="onSurfaceVariant">
            Try clearing your search or choose a blank plan below.
          </Text>
        </Card>
      ) : (
        <View style={styles.list}>
          {templates.map((tpl) => {
            const rec = isRecommended(tpl);
            const names = tpl.exerciseIds.map((eid) => getExercise(eid).name).join(', ');
            return (
              <Card key={tpl.id} highlighted={rec} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleWrap}>
                    <Text variant="titleMd">{tpl.name}</Text>
                    <Text variant="monoSm" color="primary">
                      {tpl.weeks} weeks • {tpl.exerciseIds.length} exercises • {tpl.minutesPerDay}m/day
                    </Text>
                  </View>
                  <Badge
                    label={rec ? 'Recommended' : tpl.region}
                    tone={rec ? 'secondary' : 'neutral'}
                  />
                </View>

                <View style={styles.includesBox}>
                  <Text variant="bodySm" color="onSurfaceVariant">
                    Includes: {names}.
                  </Text>
                </View>

                <Divider />

                <View style={styles.cardFooter}>
                  <Text variant="monoSm" color="warning">
                    Default: {formatPainLimit(tpl.defaultPainLimit)}
                  </Text>
                  <Button
                    label="Use template"
                    variant={rec ? 'primary' : 'tonal'}
                    size="md"
                    onPress={() => handleUseTemplate(tpl.id)}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchSection: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 2,
  },
  includesBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  emptyCard: {
    gap: spacing.xs,
  },
});
