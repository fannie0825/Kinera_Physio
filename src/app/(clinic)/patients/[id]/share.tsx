import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { QrCode } from '@/components/qr-code';
import {
  AppHeader,
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  Icon,
  Screen,
  Text,
  TextField,
} from '@/components/ui';
import {
  estimatePlanMinutes,
  firstName,
  planLink,
  planPainLimit,
} from '@/data/helpers';
import { useAppStore, usePatient } from '@/data/store';
import type { ShareChannel } from '@/data/types';
import { colors, radii, shadows, spacing } from '@/theme/tokens';

const CHANNELS: { id: ShareChannel; label: string; icon: 'sms' | 'mail' | 'qr-code-2' }[] = [
  { id: 'sms', label: 'SMS Link', icon: 'sms' },
  { id: 'email', label: 'Email', icon: 'mail' },
  { id: 'qr', label: 'Clinic QR', icon: 'qr-code-2' },
];

export default function SharePlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = usePatient(id);
  const sharePlan = useAppStore((s) => s.sharePlan);

  const [channelOverride, setChannelOverride] = useState<ShareChannel | null>(null);
  const [noteOverride, setNoteOverride] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [justSent, setJustSent] = useState(false);

  if (!patient) return null;

  const { plan } = patient;
  const limit = planPainLimit(plan.items) ?? 3;
  const channel: ShareChannel = channelOverride ?? plan.shareChannel ?? 'sms';
  const defaultNote =
    plan.noteForPatient ||
    `Hi ${firstName(patient.name)}, here is your Week ${plan.week} plan. Focus on controlled breathing and keep any discomfort at or below ${limit}/10.`;
  const note = noteOverride ?? defaultNote;
  const minutes = estimatePlanMinutes(plan.items);
  const linkDisplay = planLink(patient.planCode);
  const fullUrl = `https://${linkDisplay}`;
  const isActiveShared =
    justSent || (plan.status === 'shared' && !plan.hasUnsharedChanges);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    sharePlan(patient.id, channel, note.trim());
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    setJustSent(true);
  };

  return (
    <Screen
      gap={spacing.lg}
      header={
        <AppHeader
          onBack
          backLabel="Back to plan builder"
          title="Share Plan"
          right={<Badge label={`Week ${plan.week} Ready`} tone="secondary" />}
        />
      }
      footer={
        <View style={styles.footer}>
          <Button
            label={justSent ? `Sent to ${firstName(patient.name)}` : `Send plan to ${firstName(patient.name)}`}
            icon={justSent ? 'check' : 'send'}
            fullWidth
            disabled={plan.items.length === 0}
            onPress={handleSend}
          />
          <View style={styles.footerSecondary}>
            <Button
              label="Preview patient view"
              variant="outline"
              size="md"
              disabled={plan.status !== 'shared'}
              onPress={() => router.push(`/p/${patient.planCode}`)}
              style={{ flex: 1 }}
            />
            <Button
              label="Back to roster"
              variant="tonal"
              size="md"
              onPress={() => router.replace('/patients')}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      }>
      {plan.items.length === 0 ? (
        <Banner
          tone="warning"
          title="No exercises in this plan yet"
          message="Add at least one exercise before sharing with the patient."
          action={
            <Button
              label="Builder"
              size="sm"
              onPress={() => router.replace(`/patients/${patient.id}/builder`)}
            />
          }
        />
      ) : null}

      {/* Summary Card */}
      <Card style={styles.summaryCard}>
        <View style={styles.patientRow}>
          <Avatar name={patient.name} color={patient.avatarColor} size={48} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="titleMd" numberOfLines={1}>
              {patient.name}
            </Text>
            <Text variant="bodySm" color="onSurfaceVariant">
              {plan.title} • Week {plan.week}
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statTile}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Exercises
            </Text>
            <Text variant="monoMd">{plan.items.length}</Text>
          </View>
          <View style={styles.statTile}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Daily Time
            </Text>
            <Text variant="monoMd">{minutes}m</Text>
          </View>
          <View style={styles.statTile}>
            <Text variant="labelSm" color="onSurfaceVariant">
              Pain Limit
            </Text>
            <Text variant="monoMd" color="warning">
              ≤ {limit}/10
            </Text>
          </View>
        </View>

        <View style={styles.checklistRow}>
          {['Video demos', 'Form cues', 'Pain check-in'].map((item) => (
            <View key={item} style={styles.checkPill}>
              <Icon name="check-circle" size={14} color="secondary" />
              <Text variant="labelSm" color="onSurface">
                {item}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Delivery Method */}
      <View style={styles.section}>
        <Text variant="titleMd" accessibilityRole="header">
          Send via
        </Text>

        <View style={styles.channelsGrid} accessibilityRole="tablist" aria-label="Share channels">
          {CHANNELS.map((ch) => {
            const selected = channel === ch.id;
            return (
              <Pressable
                key={ch.id}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setChannelOverride(ch.id)}
                style={[
                  styles.channelBtn,
                  selected ? [styles.channelBtnSelected, shadows.sm] : styles.channelBtnIdle,
                ]}>
                <Icon
                  name={ch.icon}
                  size={20}
                  color={selected ? 'onPrimary' : 'onSurfaceVariant'}
                />
                <Text variant="labelSm" color={selected ? 'onPrimary' : 'onSurfaceVariant'}>
                  {ch.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Card style={styles.channelCard}>
          {channel === 'qr' ? (
            <View style={styles.qrPanel}>
              <QrCode value={fullUrl} />
              <Text variant="bodySm" color="onSurfaceVariant" align="center">
                Ask {firstName(patient.name)} to scan with their phone camera to open Week {plan.week}{' '}
                immediately.
              </Text>
            </View>
          ) : (
            <View style={styles.recipientRow}>
              <View style={{ flex: 1 }}>
                <Text variant="labelSm" color="onSurfaceVariant">
                  {channel === 'sms' ? 'Patient mobile' : 'Patient email'}
                </Text>
                <Text variant="monoSm">
                  {channel === 'sms'
                    ? patient.phone
                    : patient.email || `${firstName(patient.name).toLowerCase()}@example.com`}
                </Text>
              </View>
              <Badge label="Verified" tone="secondary" />
            </View>
          )}

          <View style={styles.linkRow}>
            <Text variant="monoSm" color="onSurfaceVariant" style={styles.linkText} numberOfLines={1}>
              {linkDisplay}
            </Text>
            <Button
              label={copied ? 'Copied' : 'Copy'}
              icon={copied ? 'check' : 'content-copy'}
              variant="outline"
              size="sm"
              onPress={handleCopy}
            />
          </View>
        </Card>
      </View>

      {/* Clinician Note */}
      <TextField
        label={`Note for ${firstName(patient.name)}`}
        multiline
        value={note}
        onChangeText={setNoteOverride}
        placeholder="Add encouragement or pain limit reminders..."
      />

      {isActiveShared ? (
        <Banner
          tone="success"
          title={`Plan sent to ${patient.name}`}
          message={`Patient link is active for Week ${plan.week}.`}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    gap: spacing.md,
  },
  patientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  checklistRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  checkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  section: {
    gap: spacing.sm,
  },
  channelsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  channelBtn: {
    flex: 1,
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  channelBtnSelected: {
    backgroundColor: colors.primary,
  },
  channelBtnIdle: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  channelCard: {
    gap: spacing.sm,
  },
  recipientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  qrPanel: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
    paddingLeft: spacing.md,
    paddingRight: 6,
    paddingVertical: 6,
  },
  linkText: {
    flex: 1,
    minWidth: 0,
  },
  footer: {
    gap: spacing.sm,
  },
  footerSecondary: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
