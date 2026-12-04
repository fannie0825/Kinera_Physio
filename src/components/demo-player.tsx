import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDosingLong, formatDuration, getExercise } from '@/data/helpers';
import type { Dosing } from '@/data/types';
import { colors, MAX_CONTENT_WIDTH, radii, spacing } from '@/theme/tokens';

import { IconButton } from './ui/button';
import { ExerciseThumb } from './ui/media';
import { Text } from './ui/text';

export interface DemoPlayerProps {
  /** Exercise to play; `null` hides the sheet. */
  exerciseId: string | null;
  /** Dosing shown under the title (falls back to the exercise default). */
  dosing?: Dosing;
  /** Form cue (falls back to the exercise default cue). */
  cue?: string;
  onClose: () => void;
}

/**
 * Bottom-sheet demo player. Videos are simulated with a timer so the flow is
 * fully interactive without hosting media; swap `ExerciseThumb` for expo-video
 * once real clips are available.
 */
export function DemoPlayer({ exerciseId, dosing, cue, onClose }: DemoPlayerProps) {
  const exercise = exerciseId ? getExercise(exerciseId) : null;

  return (
    <Modal visible={!!exercise} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close demo" style={styles.backdrop} onPress={onClose} />
      {exercise ? (
        <DemoPlayerContent key={exercise.id} exerciseId={exercise.id} dosing={dosing} cue={cue} onClose={onClose} />
      ) : null}
    </Modal>
  );
}

function DemoPlayerContent({
  exerciseId,
  dosing,
  cue,
  onClose,
}: {
  exerciseId: string;
  dosing?: Dosing;
  cue?: string;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const exercise = getExercise(exerciseId);
  const total = exercise.videoSeconds;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= total) {
          setPlaying(false);
          return total;
        }
        return e + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [playing, total]);

  const progress = total ? elapsed / total : 0;

  return (
    <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
      <View style={styles.inner}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text variant="headlineMd" accessibilityRole="header">
              {exercise.name}
            </Text>
            <Text variant="monoSm" color="onSurfaceVariant">
              {formatDosingLong(dosing ?? exercise.defaultDosing)}
            </Text>
          </View>
          <IconButton icon="close" accessibilityLabel="Close demo" onPress={onClose} />
        </View>

        <ExerciseThumb exerciseId={exercise.id} width={360} height={200} showDuration={false} style={styles.video} />

        <View style={styles.controls}>
          <IconButton
            icon={playing ? 'pause' : elapsed >= total ? 'replay' : 'play-arrow'}
            variant="primary"
            accessibilityLabel={playing ? 'Pause demo' : 'Play demo'}
            onPress={() => {
              if (elapsed >= total) setElapsed(0);
              setPlaying((p) => !p || elapsed >= total);
            }}
          />
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: total, now: elapsed }}>
            <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text variant="monoSm" color="onSurfaceVariant">
            {formatDuration(elapsed)} / {formatDuration(total)}
          </Text>
        </View>

        <View style={styles.cueBox}>
          <Text variant="labelMd" color="secondary">
            Key form cue
          </Text>
          <Text variant="bodyMd">{cue ?? exercise.defaultCue}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(26, 27, 34, 0.45)' },
  sheet: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    paddingHorizontal: spacing.page,
    paddingTop: spacing.md,
  },
  inner: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', gap: spacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  video: { width: '100%', borderRadius: radii.lg },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  track: { flex: 1, height: 6, borderRadius: radii.full, backgroundColor: colors.surfaceContainerHigh, overflow: 'hidden' },
  trackFill: { height: '100%', backgroundColor: colors.secondary },
  cueBox: {
    gap: spacing.xs,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceContainerLow,
  },
});
