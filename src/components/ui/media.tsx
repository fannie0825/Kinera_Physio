import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { formatDuration, getExercise, initials } from '@/data/helpers';
import type { ExerciseTag } from '@/data/types';
import { colors, radii } from '@/theme/tokens';

import { Icon, type IconName, Text } from './text';

/* -------------------------------------------------------------------------- */
/* Avatar                                                                      */
/* -------------------------------------------------------------------------- */

export interface AvatarProps {
  name: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Circular initials avatar (full rounding is reserved for avatars). */
export function Avatar({ name, color = colors.primaryContainer, size = 48, style }: AvatarProps) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: radii.full, backgroundColor: color },
        style,
      ]}>
      <Text
        variant={size >= 56 ? 'headlineMd' : size >= 40 ? 'titleMd' : 'labelMd'}
        color="onPrimary"
        style={{ fontSize: Math.round(size * 0.36), lineHeight: Math.round(size * 0.44) }}>
        {initials(name)}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Exercise thumbnail                                                          */
/* -------------------------------------------------------------------------- */

const REGION_VISUALS: Partial<Record<ExerciseTag, { icon: IconName; bg: string; fg: string }>> = {
  Lumbar: { icon: 'accessibility-new', bg: '#E6ECFB', fg: colors.primaryContainer },
  Hip: { icon: 'directions-walk', bg: '#DDF6F2', fg: colors.secondary },
  Knee: { icon: 'directions-run', bg: '#E3F1EF', fg: colors.success },
  Cervical: { icon: 'self-improvement', bg: '#EEEDF7', fg: colors.onSurfaceVariant },
  Shoulder: { icon: 'sports-gymnastics', bg: '#FCEDE6', fg: colors.tertiaryContainer },
};

const DEFAULT_VISUAL = { icon: 'fitness-center' as IconName, bg: colors.surfaceContainerLow, fg: colors.primary };

export function exerciseVisual(exerciseId: string) {
  const ex = getExercise(exerciseId);
  for (const tag of ex.tags) {
    const v = REGION_VISUALS[tag];
    if (v) return v;
  }
  return DEFAULT_VISUAL;
}

export interface ExerciseThumbProps {
  exerciseId: string;
  width?: number;
  height?: number;
  /** Show the "▶ 0:45" duration pill. Defaults to true. */
  showDuration?: boolean;
  /** Large centered play button (used for hero video tiles). */
  showPlayButton?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Exercise demo thumbnail. The Stitch mocks used photos; here each exercise gets a
 * tinted tile with a region glyph so the library scales to any number of exercises.
 */
export function ExerciseThumb({
  exerciseId,
  width = 96,
  height = 64,
  showDuration = true,
  showPlayButton,
  onPress,
  style,
}: ExerciseThumbProps) {
  const ex = getExercise(exerciseId);
  const v = exerciseVisual(exerciseId);
  const content = (
    <>
      <Icon name={v.icon} size={Math.round(Math.min(width, height) * 0.5)} style={{ color: v.fg, opacity: 0.85 }} />
      {showPlayButton ? (
        <View style={styles.playButton}>
          <Icon name="play-arrow" size={28} color="onPrimary" />
        </View>
      ) : null}
      {showDuration ? (
        <View style={styles.durationPill}>
          <Icon name="play-arrow" size={12} color="inverseOnSurface" />
          <Text variant="monoSm" color="inverseOnSurface" style={styles.durationText}>
            {formatDuration(ex.videoSeconds)}
          </Text>
        </View>
      ) : null}
    </>
  );
  const frame: StyleProp<ViewStyle> = [styles.thumb, { width, height, backgroundColor: v.bg }, style];
  if (!onPress) return <View style={frame}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Play ${ex.name} demo, ${formatDuration(ex.videoSeconds)}`}
      onPress={onPress}
      style={({ pressed }) => [frame, pressed ? { opacity: 0.85 } : null]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  thumb: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariantFaint,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationPill: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(47, 48, 55, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  durationText: { fontSize: 11, lineHeight: 14 },
  playButton: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: radii.full,
    backgroundColor: 'rgba(0, 40, 142, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
