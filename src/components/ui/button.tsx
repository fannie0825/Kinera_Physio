import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, type ColorName, radii, shadows, spacing, type TypographyVariant } from '@/theme/tokens';

import { Icon, type IconName, Text } from './text';

export type ButtonVariant = 'primary' | 'secondary' | 'tonal' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  trailingIcon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

const VARIANTS: Record<ButtonVariant, { bg: string; pressedBg: string; fg: ColorName; border?: string; shadow?: boolean }> = {
  primary: { bg: colors.primary, pressedBg: colors.primaryContainer, fg: 'onPrimary', shadow: true },
  secondary: { bg: colors.secondary, pressedBg: colors.success, fg: 'onSecondary', shadow: true },
  tonal: { bg: colors.surfaceContainerLow, pressedBg: colors.surfaceContainer, fg: 'primary' },
  outline: {
    bg: colors.surfaceContainerLowest,
    pressedBg: colors.surfaceContainerLow,
    fg: 'onSurface',
    border: colors.outlineVariant,
  },
  ghost: { bg: 'transparent', pressedBg: colors.surfaceContainerLow, fg: 'primary' },
  danger: { bg: colors.errorContainer, pressedBg: '#FFC7C1', fg: 'onErrorContainer' },
};

const SIZES: Record<ButtonSize, { py: number; px: number; text: TypographyVariant; icon: number; radius: number }> = {
  sm: { py: 4, px: 12, text: 'labelSm', icon: 16, radius: radii.md },
  md: { py: 7, px: 12, text: 'labelMd', icon: 18, radius: radii.md },
  lg: { py: 12, px: spacing.lg, text: 'labelLg', icon: 20, radius: radii.md },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  trailingIcon,
  disabled,
  loading,
  fullWidth,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed ? v.pressedBg : v.bg,
          paddingVertical: s.py,
          paddingHorizontal: s.px,
          borderRadius: s.radius,
          borderWidth: v.border ? 1 : 0,
          borderColor: v.border,
          opacity: inactive ? 0.5 : 1,
        },
        v.shadow && size !== 'sm' ? shadows.sm : null,
        fullWidth ? styles.fullWidth : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={colors[v.fg]} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={s.icon} color={v.fg} /> : null}
          <Text variant={s.text} color={v.fg} numberOfLines={1}>
            {label}
          </Text>
          {trailingIcon ? <Icon name={trailingIcon} size={s.icon} color={v.fg} /> : null}
        </>
      )}
    </Pressable>
  );
}

export type IconButtonVariant = 'tonal' | 'plain' | 'primary' | 'outline';

export interface IconButtonProps {
  icon: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: number;
  iconSize?: number;
  color?: ColorName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = 'tonal',
  size = 36,
  iconSize = 20,
  color,
  disabled,
  style,
  testID,
}: IconButtonProps) {
  const bg =
    variant === 'tonal'
      ? colors.surfaceContainerLow
      : variant === 'primary'
        ? colors.primary
        : variant === 'outline'
          ? colors.surfaceContainerLowest
          : 'transparent';
  const fg: ColorName = color ?? (variant === 'primary' ? 'onPrimary' : variant === 'plain' ? 'onSurfaceVariant' : 'onSurface');
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={size < 40 ? (44 - size) / 2 : 0}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: radii.md,
          backgroundColor: pressed ? (variant === 'primary' ? colors.primaryContainer : colors.surfaceContainer) : bg,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: colors.outlineVariant,
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}>
      <Icon name={icon} size={iconSize} color={fg} />
    </Pressable>
  );
}

/** Horizontal row helper used for button groups. */
export function ButtonRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fullWidth: { alignSelf: 'stretch' },
  iconButton: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
