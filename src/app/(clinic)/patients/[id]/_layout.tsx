import { Redirect, Stack, useLocalSearchParams } from 'expo-router';

import { usePatient } from '@/data/store';
import { colors } from '@/theme/tokens';

/** Per-patient stack: workspace tabs (overview / builder / library) + share & templates flows. */
export default function PatientLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = usePatient(id);
  if (!patient) return <Redirect href="/patients" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(workspace)" />
      <Stack.Screen name="share" />
      <Stack.Screen name="templates" />
    </Stack>
  );
}
