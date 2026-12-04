import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { colors, radii, spacing } from '@/theme/tokens';

export interface QrCodeProps {
  value: string;
  size?: number;
}

const GRID = 21;

function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function isInFinder(r: number, c: number): boolean {
  const topLeft = r < 7 && c < 7;
  const topRight = r < 7 && c >= GRID - 7;
  const bottomLeft = r >= GRID - 7 && c < 7;
  return topLeft || topRight || bottomLeft;
}

function isFinderQuietZone(r: number, c: number): boolean {
  const topLeft = r < 8 && c < 8;
  const topRight = r < 8 && c >= GRID - 8;
  const bottomLeft = r >= GRID - 8 && c < 8;
  return (topLeft || topRight || bottomLeft) && !isInFinder(r, c);
}

function isFinderFilled(r: number, c: number): boolean {
  const localR = r >= GRID - 7 ? r - (GRID - 7) : r;
  const localC = c >= GRID - 7 ? c - (GRID - 7) : c;
  if (localR === 0 || localR === 6 || localC === 0 || localC === 6) return true;
  if (localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4) return true;
  return false;
}

/** Deterministic decorative QR matrix rendered via react-native-svg. */
export function QrCode({ value, size = 168 }: QrCodeProps) {
  const cell = size / GRID;
  const seed = fnv1a(value);
  const rects: { r: number; c: number }[] = [];

  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (isInFinder(r, c)) {
        if (isFinderFilled(r, c)) rects.push({ r, c });
        continue;
      }
      if (isFinderQuietZone(r, c)) continue;
      // Timing lines on row 6 / col 6
      if ((r === 6 || c === 6) && (r + c) % 2 === 0) {
        rects.push({ r, c });
        continue;
      }
      const cellHash = fnv1a(`${seed}:${r}:${c}`);
      if ((cellHash & 1) === 1) {
        rects.push({ r, c });
      }
    }
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`QR code for ${value}`}
      style={styles.frame}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect x={0} y={0} width={size} height={size} fill={colors.surfaceContainerLowest} />
        {rects.map(({ r, c }) => (
          <Rect
            key={`${r}-${c}`}
            x={c * cell}
            y={r * cell}
            width={cell}
            height={cell}
            fill={colors.onSurface}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
    backgroundColor: colors.surfaceContainerLowest,
    alignSelf: 'center',
  },
});
