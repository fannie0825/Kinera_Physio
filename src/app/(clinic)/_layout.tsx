import { Redirect, Stack } from 'expo-router';

import { useAppStore } from '@/data/store';
import { colors } from '@/theme/tokens';

/** Clinician-only area. Patients and signed-out users are sent back to sign-in. */
export default function ClinicLayout() {
  const session = useAppStore((s) => s.session);
  if (session?.role !== 'physio') return <Redirect href="/" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="patients/index" />
      <Stack.Screen name="patients/new" options={{ presentation: 'modal' }} />
      <Stack.Screen name="patients/[id]" />
    </Stack>
  );
}
