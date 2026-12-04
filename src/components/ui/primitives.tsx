import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, type ColorName, radii, shadows, spacing, typography } from '@/theme/tokens';

import { Icon, type IconName, Text } from './text';

/* -------------------------------------------------------------------------- */
/* Card                                                                        */
/* -------------------------------------------------------------------------- */

export interface CardProps {
  children: ReactNode;
  /** Cobalt border to mark the focused / active item. */
  highlighted?: boolean;
  /** Tonal inset well (surface-container-low) instead of an elevated card. */
  inset?: boolean;
  padded?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Card({ children, highlighted, inset, padded = true, onPress, accessibilityLabel, style, testID }: CardProps) {
  const base: StyleProp<ViewStyle> = [
    styles.card,
    inset ? styles.cardInset : shadows.soft,
    highlighted ? { borderColor: colors.primary } : null,
    padded ? { padding: spacing.md } : null,
    style,
  ];
  if (!onPress) {
    return (
      <View testID={testID} style={base}>
        {children}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, pressed ? { backgroundColor: colors.surfaceContainerLow } : null]}>
      {children}
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Chip                                                                        */
/* -------------------------------------------------------------------------- */

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** Teal styling, used for clinical protocol quick-apply chips. */
  tone?: 'primary' | 'secondary';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Chip({ label, selected, onPress, icon, tone = 'primary', style, testID }: ChipProps) {
  const selectedBg = tone === 'secondary' ? colors.secondary : colors.primary;
  const fg: ColorName = selected ? (tone === 'secondary' ? 'onSecondary' : 'onPrimary') : 'onSurfaceVariant';
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: selectedBg, borderColor: selectedBg }
          : { backgroundColor: pressed ? colors.surfaceContainerLow : colors.surfaceContainerLowest },
        style,
      ]}>
      {icon ? <Icon name={icon} size={16} color={selected ? fg : tone === 'secondary' ? 'secondary' : 'primary'} /> : null}
      <Text variant="labelMd" color={fg} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Badge                                                                       */
/* -------------------------------------------------------------------------- */

export type BadgeTone = 'secondary' | 'neutral' | 'error' | 'warning' | 'primary' | 'success';

const BADGE_TONES: Record<BadgeTone, { bg: string; fg: ColorName }> = {
  secondary: { bg: colors.secondaryContainer, fg: 'onSecondaryContainer' },
  neutral: { bg: colors.surfaceContainer, fg: 'onSurfaceVariant' },
  error: { bg: 'rgba(255, 218, 214, 0.6)', fg: 'onErrorContainer' },
  warning: { bg: colors.warningContainer, fg: 'warning' },
  primary: { bg: 'rgba(30, 64, 175, 0.08)', fg: 'primary' },
  success: { bg: 'rgba(13, 148, 136, 0.12)', fg: 'success' },
};

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
  mono?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'neutral', icon, mono, style }: BadgeProps) {
  const t = BADGE_TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }, style]}>
      {icon ? <Icon name={icon} size={12} color={t.fg} /> : null}
      <Text variant={mono ? 'monoSm' : 'labelSm'} color={t.fg} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Banner                                                                      */
/* -------------------------------------------------------------------------- */

export type BannerTone = 'warning' | 'error' | 'success' | 'info';

const BANNER_TONES: Record<BannerTone, { bg: string; border: string; fg: ColorName; icon: IconName }> = {
  warning: { bg: colors.warningContainer, border: 'rgba(180, 83, 9, 0.25)', fg: 'warning', icon: 'warning' },
  error: { bg: colors.errorContainer, border: 'rgba(186, 26, 26, 0.25)', fg: 'onErrorContainer', icon: 'error-outline' },
  success: { bg: 'rgba(134, 242, 228, 0.35)', border: 'rgba(0, 106, 97, 0.25)', fg: 'secondary', icon: 'check-circle' },
  info: { bg: 'rgba(30, 64, 175, 0.06)', border: 'rgba(30, 64, 175, 0.2)', fg: 'primary', icon: 'info-outline' },
};

export interface BannerProps {
  title: string;
  message?: string;
  tone?: BannerTone;
  icon?: IconName;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Banner({ title, message, tone = 'info', icon, action, style }: BannerProps) {
  const t = BANNER_TONES[tone];
  return (
    <View
      accessibilityRole={tone === 'error' || tone === 'warning' ? 'alert' : undefined}
      style={[styles.banner, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <Icon name={icon ?? t.icon} size={20} color={t.fg} />
      <View style={styles.bannerText}>
        <Text variant="labelLg" color={t.fg}>
          {title}
        </Text>
        {message ? (
          <Text variant="bodySm" color="onSurfaceVariant">
            {message}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Inputs                                                                      */
/* -------------------------------------------------------------------------- */

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  /** Right-aligned element next to the label (e.g. "Forgot password?"). */
  labelAccessory?: ReactNode;
  /** Element inside the field on the right (e.g. visibility toggle). */
  trailing?: ReactNode;
  mono?: boolean;
  error?: string;
  hint?: string;
  style?: StyleProp<ViewStyle>;
}

export function TextField({ label, labelAccessory, trailing, mono, error, hint, style, multiline, ...input }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style]}>
      {label || labelAccessory ? (
        <View style={styles.fieldLabelRow}>
          {label ? (
            <Text variant="labelMd" color="onSurface">
              {label}
            </Text>
          ) : (
            <View />
          )}
          {labelAccessory}
        </View>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          multiline ? styles.inputWrapMultiline : null,
          { borderColor: error ? colors.error : focused ? colors.primary : colors.outlineVariantSoft },
        ]}>
        <TextInput
          placeholderTextColor={colors.outline}
          accessibilityLabel={label}
          {...input}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[
            mono ? typography.monoMd : typography.bodyMd,
            styles.input,
            multiline ? styles.inputMultiline : null,
          ]}
        />
        {trailing}
      </View>
      {error ? (
        <Text variant="bodySm" color="error">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="bodySm" color="onSurfaceVariant">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
  /** Optional trailing action (e.g. filter button). */
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function SearchBar({ value, onChangeText, placeholder, accessibilityLabel, trailing, style }: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.search, shadows.sm, { borderColor: focused ? colors.primary : colors.outlineVariant }, style]}>
      <Icon name="search" size={20} color="outline" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.outline}
        accessibilityLabel={accessibilityLabel ?? placeholder}
        returnKeyType="search"
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[typography.bodyMd, styles.searchInput]}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText('')} hitSlop={10}>
          <Icon name="close" size={18} color="outline" />
        </Pressable>
      ) : null}
      {trailing}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Stepper                                                                     */
/* -------------------------------------------------------------------------- */

export interface StepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Accessible noun, e.g. "sets" → "Decrease sets". */
  unit?: string;
  /** Display formatter, e.g. (v) => `${v}s`. */
  format?: (value: number) => string;
  invalid?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Stepper({ label, value, onChange, min = 0, max = 99, step = 1, unit, format, invalid, style }: StepperProps) {
  const noun = unit ?? label.toLowerCase();
  const canDec = value - step >= min;
  const canInc = value + step <= max;
  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: format ? format(value) : String(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment' && canInc) onChange(value + step);
        if (e.nativeEvent.actionName === 'decrement' && canDec) onChange(value - step);
      }}
      style={[styles.stepper, invalid ? { borderColor: colors.error, backgroundColor: colors.errorContainer } : null, style]}>
      <Text variant="labelSm" color={invalid ? 'onErrorContainer' : 'onSurfaceVariant'} style={styles.stepperLabel} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.stepperControls}>
        <StepperButton icon="remove" label={`Decrease ${noun}`} disabled={!canDec} onPress={() => onChange(value - step)} />
        <Text variant="monoSm" align="center" style={styles.stepperValue} numberOfLines={1}>
          {format ? format(value) : value}
        </Text>
        <StepperButton icon="add" label={`Increase ${noun}`} disabled={!canInc} onPress={() => onChange(value + step)} />
      </View>
    </View>
  );
}

function StepperButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.stepperButton,
        { opacity: disabled ? 0.35 : 1, backgroundColor: pressed ? colors.surfaceContainer : colors.surfaceContainerLowest },
      ]}>
      <Icon name={icon} size={14} />
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Segmented control                                                           */
/* -------------------------------------------------------------------------- */

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  /** Text color when selected. Defaults to primary. */
  activeColor?: ColorName;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string>({ options, value, onChange, accessibilityLabel, style }: SegmentedControlProps<T>) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={[styles.segmented, style]}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(opt.value)}
            style={[styles.segment, selected ? [styles.segmentSelected, shadows.sm] : null]}>
            <Text variant="labelMd" color={selected ? (opt.activeColor ?? 'primary') : 'onSurfaceVariant'}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Misc                                                                        */
/* -------------------------------------------------------------------------- */

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({ title, subtitle, action, style }: SectionHeaderProps) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1 }}>
        <Text variant="titleMd" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" color="onSurfaceVariant">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

export const keyboardNumeric: KeyboardTypeOptions = 'number-pad';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
  },
  cardInset: {
    backgroundColor: colors.surfaceContainerLow,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: 12,
  },
  bannerText: { flex: 1, gap: 2 },
  field: { gap: spacing.xs },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    backgroundColor: colors.surfaceContainerLow,
    paddingRight: spacing.sm,
  },
  inputWrapMultiline: { alignItems: 'flex-start' },
  input: {
    flex: 1,
    color: colors.onSurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    minHeight: 44,
    outlineStyle: 'none',
  } as object,
  inputMultiline: { minHeight: 96, textAlignVertical: 'top' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.md,
    minHeight: 44,
  },
  searchInput: { flex: 1, color: colors.onSurface, paddingVertical: 10, outlineStyle: 'none' } as object,
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  stepperLabel: { paddingLeft: 4, flexShrink: 1 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepperValue: { minWidth: 28 },
  stepperButton: {
    width: 24,
    height: 24,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariantSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: 4,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceContainerLow,
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: radii.sm },
  segmentSelected: { backgroundColor: colors.surfaceContainerLowest },
  divider: { height: 1, backgroundColor: colors.outlineVariantFaint },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm },
});
