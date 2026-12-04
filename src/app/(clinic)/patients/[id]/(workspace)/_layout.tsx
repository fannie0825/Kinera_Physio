import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { BottomNav, type BottomNavItem } from '@/components/ui';
import { colors } from '@/theme/tokens';

/**
 * Patient workspace: Overview / Plan Builder / Library share a persistent bottom
 * nav (matches the "Shared Bottom Navigation Bar" in the Stitch screens).
 */
export default function WorkspaceLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const base = `/patients/${id}`;
  const items: BottomNavItem[] = [
    { label: 'Overview', icon: 'person', href: base, match: (p) => p === base },
    { label: 'Plan Builder', icon: 'edit-calendar', href: `${base}/builder`, match: (p) => p.startsWith(`${base}/builder`) },
    { label: 'Library', icon: 'fitness-center', href: `${base}/library`, match: (p) => p.startsWith(`${base}/library`) },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: colors.background } }} />
      <BottomNav items={items} />
    </View>
  );
}
