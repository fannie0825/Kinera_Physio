import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  Banner,
  BrandMark,
  Button,
  Card,
  Icon,
  IconButton,
  Screen,
  SegmentedControl,
  Text,
  TextField,
} from '@/components/ui';
import { CLINICIAN, useAppStore } from '@/data/store';
import { spacing } from '@/theme/tokens';

type RoleTab = 'physio' | 'patient';

export default function WelcomeSignInScreen() {
  const session = useAppStore((s) => s.session);
  const patients = useAppStore((s) => s.patients);
  const signInPhysio = useAppStore((s) => s.signInPhysio);
  const signInPatient = useAppStore((s) => s.signInPatient);

  const [role, setRole] = useState<RoleTab>('physio');
  const [email, setEmail] = useState(CLINICIAN.email);
  const [password, setPassword] = useState('kinera-demo');
  const [showPw, setShowPw] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const [code, setCode] = useState('elena-w3');
  const [birthYear, setBirthYear] = useState('1988');
  const [error, setError] = useState<string | null>(null);

  if (session?.role === 'physio') {
    return <Redirect href="/patients" />;
  }
  if (session?.role === 'patient') {
    const activePatient = patients.find((p) => p.id === session.patientId);
    if (activePatient) {
      return <Redirect href={`/p/${activePatient.planCode}`} />;
    }
  }

  const handleRoleChange = (next: RoleTab) => {
    setRole(next);
    setError(null);
    setResetSent(false);
  };

  const handlePhysioSignIn = () => {
    setError(null);
    const res = signInPhysio(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.replace('/patients');
  };

  const handlePatientSignIn = () => {
    setError(null);
    const res = signInPatient(code, birthYear);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const target = useAppStore.getState().patients.find((p) => p.id === res.patientId);
    if (target) {
      router.replace(`/p/${target.planCode}`);
    }
  };

  return (
    <Screen contentStyle={styles.container} gap={spacing.lg}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <BrandMark size={40} />
          <Text variant="headlineMd">Kinera Physio</Text>
        </View>
        <View style={styles.heroCopy}>
          <Text variant="displayLgMobile" accessibilityRole="header">
            Clinical exercise plans, shared simply
          </Text>
          <Text variant="bodyMd" color="onSurfaceVariant">
            Sign in to manage patient plans or open your personal rehab schedule.
          </Text>
        </View>
      </View>

      <View style={styles.main}>
        <Card style={styles.authCard}>
          <SegmentedControl
            accessibilityLabel="Account role"
            value={role}
            onChange={handleRoleChange}
            options={[
              { value: 'physio', label: 'Physiotherapist', activeColor: 'primary' },
              { value: 'patient', label: 'Patient', activeColor: 'secondary' },
            ]}
          />

          {role === 'physio' ? (
            <View style={styles.form}>
              <TextField
                label="Clinic email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
              />

              <TextField
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError(null);
                }}
                secureTextEntry={!showPw}
                autoCapitalize="none"
                textContentType="password"
                onSubmitEditing={handlePhysioSignIn}
                labelAccessory={
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setResetSent(true)}
                    hitSlop={8}>
                    <Text variant="labelSm" color="primary">
                      Forgot password?
                    </Text>
                  </Pressable>
                }
                trailing={
                  <IconButton
                    icon={showPw ? 'visibility-off' : 'visibility'}
                    variant="plain"
                    size={32}
                    iconSize={18}
                    color="onSurfaceVariant"
                    accessibilityLabel={showPw ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPw((v) => !v)}
                  />
                }
              />

              {resetSent ? (
                <Banner
                  tone="info"
                  title="Password reset link sent"
                  message={`Check ${email.trim() || CLINICIAN.email} for instructions.`}
                />
              ) : null}

              {error ? (
                <Text variant="bodySm" color="error" accessibilityRole="alert">
                  {error}
                </Text>
              ) : null}

              <Button
                label="Sign in to clinic"
                trailingIcon="arrow-forward"
                fullWidth
                onPress={handlePhysioSignIn}
              />
            </View>
          ) : (
            <View style={styles.form}>
              <TextField
                label="Plan code or mobile number"
                value={code}
                onChangeText={(text) => {
                  setCode(text);
                  setError(null);
                }}
                mono
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TextField
                label="Birth year (verification)"
                value={birthYear}
                onChangeText={(text) => {
                  setBirthYear(text);
                  setError(null);
                }}
                mono
                keyboardType="number-pad"
                maxLength={4}
                onSubmitEditing={handlePatientSignIn}
              />

              {error ? (
                <Text variant="bodySm" color="error" accessibilityRole="alert">
                  {error}
                </Text>
              ) : null}

              <Button
                label="Open my plan"
                variant="secondary"
                trailingIcon="arrow-forward"
                fullWidth
                onPress={handlePatientSignIn}
              />

              <Text variant="bodySm" color="onSurfaceVariant" align="center">
                Received an SMS or email link? Tap it directly to skip sign-in.
              </Text>
            </View>
          )}
        </Card>

        <Text variant="bodySm" color="onSurfaceVariant" align="center">
          Demo: any password ≥ 6 chars • patient code elena-w3 / 1988 • priya-w4 / 1979
        </Text>
      </View>

      <View style={styles.footer}>
        <Icon name="verified-user" size={16} color="secondary" />
        <Text variant="labelSm" color="onSurfaceVariant">
          Private clinic-to-patient link encryption
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
  },
  header: {
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroCopy: {
    gap: spacing.xs,
  },
  main: {
    gap: spacing.md,
    marginVertical: 'auto',
    paddingVertical: spacing.md,
  },
  authCard: {
    gap: spacing.md,
  },
  form: {
    gap: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
