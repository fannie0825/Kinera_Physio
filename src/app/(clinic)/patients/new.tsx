import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader, Button, Card, Screen, Text, TextField } from '@/components/ui';
import { useAppStore } from '@/data/store';
import { spacing } from '@/theme/tokens';

export default function NewPatientScreen() {
  const addPatient = useAppStore((s) => s.addPatient);

  const [name, setName] = useState('');
  const [condition, setCondition] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreate = () => {
    const trimmedName = name.trim();
    const trimmedCondition = condition.trim();
    const yearNum = Number.parseInt(birthYear.trim(), 10);
    if (!trimmedName) {
      setError('Enter the patient’s full name.');
      return;
    }
    if (!trimmedCondition) {
      setError('Enter the primary presenting condition or rehab goal.');
      return;
    }
    if (!Number.isFinite(yearNum) || yearNum < 1920 || yearNum > 2025) {
      setError('Enter a valid 4-digit birth year (1920–2025).');
      return;
    }
    setError(null);
    const id = addPatient({
      name: trimmedName,
      condition: trimmedCondition,
      birthYear: yearNum,
      phone: phone.trim() || '+1 (555) 010-0000',
      email: email.trim(),
    });
    router.replace(`/patients/${id}/templates`);
  };

  return (
    <Screen
      header={<AppHeader onBack backLabel="Back to patients" title="New patient" />}
      footer={
        <Button
          label="Create patient & choose protocol"
          trailingIcon="arrow-forward"
          fullWidth
          onPress={handleCreate}
        />
      }>
      <Card style={styles.card}>
        <Text variant="titleMd">Patient intake details</Text>
        <Text variant="bodySm" color="onSurfaceVariant">
          Add a new patient to assign a clinical protocol or build a custom plan.
        </Text>

        <View style={styles.fields}>
          <TextField
            label="Full name"
            placeholder="e.g. Jordan Lee"
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError(null);
            }}
            autoCapitalize="words"
          />

          <TextField
            label="Presenting condition / focus"
            placeholder="e.g. Cervical Mobility, Lumbar Stabilization"
            value={condition}
            onChangeText={(v) => {
              setCondition(v);
              setError(null);
            }}
          />

          <TextField
            label="Birth year"
            placeholder="1985"
            value={birthYear}
            onChangeText={(v) => {
              setBirthYear(v.replace(/\D/g, '').slice(0, 4));
              setError(null);
            }}
            mono
            keyboardType="number-pad"
            maxLength={4}
            hint="Used for patient link verification."
          />

          <TextField
            label="Mobile number"
            placeholder="+1 (555) 019-2834"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <TextField
            label="Email address"
            placeholder="jordan.lee@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {error ? (
          <Text variant="bodySm" color="error" accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  fields: {
    gap: spacing.md,
  },
});
