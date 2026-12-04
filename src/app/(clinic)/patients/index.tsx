import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppHeader,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  Screen,
  SearchBar,
  Text,
} from '@/components/ui';
import { rosterStatus } from '@/data/helpers';
import { useAppStore } from '@/data/store';
import type { Patient } from '@/data/types';
import { spacing } from '@/theme/tokens';

type FilterTab = 'all' | 'shared' | 'needs-action';

export default function PatientRosterScreen() {
  const patients = useAppStore((s) => s.patients);
  const signOut = useAppStore((s) => s.signOut);
  const resetDemo = useAppStore((s) => s.resetDemo);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const status = rosterStatus(p);
      if (filter !== 'all' && status.filter !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.plan.title.toLowerCase().includes(q)
      );
    });
  }, [patients, query, filter]);

  const handleSignOut = () => {
    signOut();
    router.replace('/');
  };

  const handleResetDemo = () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && !window.confirm('Reset all patients and plans back to the demo seed?')) {
        return;
      }
      resetDemo();
      router.replace('/');
      return;
    }
    Alert.alert('Reset demo data', 'Restore the 4 sample patients and default plans?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          resetDemo();
          router.replace('/');
        },
      },
    ]);
  };

  const openPatient = (p: Patient) => {
    if (p.plan.status === 'none' || p.plan.items.length === 0) {
      router.push(`/patients/${p.id}/templates`);
    } else {
      router.push(`/patients/${p.id}`);
    }
  };

  return (
    <Screen
      header={
        <AppHeader
          title="Patients"
          right={
            <View style={styles.headerActions}>
              <Button
                label="New"
                icon="person-add"
                size="md"
                onPress={() => router.push('/patients/new')}
              />
              <IconButton
                icon="logout"
                accessibilityLabel="Sign out"
                onPress={handleSignOut}
              />
            </View>
          }
        />
      }>
      <View style={styles.searchSection}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search patients or conditions..."
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          <Chip
            label={`All (${patients.length})`}
            selected={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <Chip
            label="Shared Plans"
            selected={filter === 'shared'}
            onPress={() => setFilter('shared')}
          />
          <Chip
            label="Needs Action"
            selected={filter === 'needs-action'}
            onPress={() => setFilter('needs-action')}
          />
        </ScrollView>
      </View>

      {filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleMd">No matching patients</Text>
          <Text variant="bodySm" color="onSurfaceVariant">
            Try clearing your search or switching the status filter.
          </Text>
          <Button
            label="Show all patients"
            variant="tonal"
            size="md"
            onPress={() => {
              setQuery('');
              setFilter('all');
            }}
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {filtered.map((p, index) => {
            const status = rosterStatus(p);
            const hasItems = p.plan.items.length > 0;
            const subtitle =
              p.plan.status === 'none' || !hasItems
                ? `${p.condition} • New intake`
                : `${p.plan.title} • Week ${p.plan.week}`;
            const statsLabel = !hasItems
              ? '0 exercises assigned'
              : `${p.adherence}% adherence • ${p.plan.items.length} exercises`;

            return (
              <Card
                key={p.id}
                highlighted={index === 0 && filter === 'all' && !query}
                onPress={() => openPatient(p)}
                accessibilityLabel={`Open ${p.name}`}
                style={styles.card}>
                <View style={styles.cardTop}>
                  <Avatar name={p.name} color={p.avatarColor} size={48} />
                  <View style={styles.cardInfo}>
                    <View style={styles.cardNameRow}>
                      <Text variant="titleMd" style={styles.nameText} numberOfLines={1}>
                        {p.name}
                      </Text>
                      <Badge label={status.label} tone={status.tone} />
                    </View>
                    <Text variant="bodySm" color="onSurfaceVariant" numberOfLines={1}>
                      {subtitle}
                    </Text>
                  </View>
                </View>

                <Divider />

                <View style={styles.cardBottom}>
                  <Text
                    variant="monoSm"
                    color={status.filter === 'shared' ? 'secondary' : 'onSurfaceVariant'}
                    style={styles.statsText}
                    numberOfLines={1}>
                    {statsLabel}
                  </Text>
                  <View style={styles.cardActions}>
                    {p.plan.status === 'none' || !hasItems ? (
                      <Button
                        label="Create plan"
                        size="sm"
                        onPress={() => router.push(`/patients/${p.id}/templates`)}
                      />
                    ) : p.plan.status === 'draft' ? (
                      <>
                        <Button
                          label="Edit draft"
                          variant="tonal"
                          size="sm"
                          onPress={() => router.push(`/patients/${p.id}/builder`)}
                        />
                        <Button
                          label="Open"
                          size="sm"
                          onPress={() => router.push(`/patients/${p.id}`)}
                        />
                      </>
                    ) : (
                      <>
                        <Button
                          label="Share"
                          variant="tonal"
                          size="sm"
                          onPress={() => router.push(`/patients/${p.id}/share`)}
                        />
                        <Button
                          label="Open"
                          size="sm"
                          onPress={() => router.push(`/patients/${p.id}`)}
                        />
                      </>
                    )}
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}

      <View style={styles.resetRow}>
        <Button
          label="Reset demo data"
          variant="ghost"
          size="sm"
          onPress={handleResetDemo}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  cardNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  nameText: {
    flex: 1,
    minWidth: 0,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statsText: {
    flex: 1,
    minWidth: 0,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyCard: {
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  resetRow: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
});
