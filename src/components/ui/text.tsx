import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Text as RNText, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { colors, type ColorName, typography, type TypographyVariant } from '@/theme/tokens';

export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: ColorName;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

/** Typography primitive bound to the design-system type scale. */
export function Text({ variant = 'bodyMd', color = 'onSurface', align, style, ...rest }: TextProps) {
  return (
    <RNText
      {...rest}
      style={[typography[variant], { color: colors[color] }, align ? { textAlign: align } : null, style]}
    />
  );
}

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorName;
  style?: StyleProp<TextStyle>;
}

/** Material icon (Material Symbols in the designs map 1:1 to MaterialIcons glyphs). */
export function Icon({ name, size = 20, color = 'onSurface', style }: IconProps) {
  return <MaterialIcons name={name} size={size} color={colors[color]} style={style} accessibilityElementsHidden importantForAccessibility="no" />;
}
