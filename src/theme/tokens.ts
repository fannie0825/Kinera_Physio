/**
 * Kinera Physio design tokens.
 * Source of truth: design/kinera_physio_design_system.md (Stitch export).
 */
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  accent: '#0D9488',
  success: '#0F766E',
  warning: '#B45309',

  primary: '#00288E',
  onPrimary: '#FFFFFF',
  primaryContainer: '#1E40AF',
  onPrimaryContainer: '#A8B8FF',
  secondary: '#006A61',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#86F2E4',
  onSecondaryContainer: '#006F66',
  tertiary: '#611E00',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#872D00',
  onTertiaryContainer: '#FFA583',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  background: '#F6F8FC',
  onBackground: '#1A1B22',
  surface: '#FBF8FF',
  surfaceDim: '#DAD9E3',
  surfaceBright: '#FBF8FF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F4F2FC',
  surfaceContainer: '#EEEDF7',
  surfaceContainerHigh: '#E8E7F1',
  surfaceContainerHighest: '#E3E1EB',
  onSurface: '#1A1B22',
  surfaceVariant: '#E1E1F2',
  onSurfaceVariant: '#444653',
  outline: '#757684',
  outlineVariant: '#C4C5D5',
  /** outline-variant at ~60% opacity, used for most card hairlines. */
  outlineVariantSoft: 'rgba(196, 197, 213, 0.6)',
  /** outline-variant at ~40% opacity, used for dividers. */
  outlineVariantFaint: 'rgba(196, 197, 213, 0.4)',
  inverseSurface: '#2F3037',
  inverseOnSurface: '#F1F0FA',
  inversePrimary: '#B8C4FF',
  /** Warning container used for pain-limit / red-flag banners. */
  warningContainer: '#FEF3E2',
} as const;

export type ColorName = keyof typeof colors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  section: 40,
  page: 16,
} as const;

export const radii = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const fontFamilies = {
  outfitSemiBold: 'Outfit_600SemiBold',
  outfitBold: 'Outfit_700Bold',
  dmSansRegular: 'DMSans_400Regular',
  dmSansMedium: 'DMSans_500Medium',
  dmSansSemiBold: 'DMSans_600SemiBold',
  dmSansBold: 'DMSans_700Bold',
  monoMedium: 'IBMPlexMono_500Medium',
  monoSemiBold: 'IBMPlexMono_600SemiBold',
} as const;

const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const typography = {
  displayLg: { fontFamily: fontFamilies.outfitBold, fontSize: 36, lineHeight: 42, letterSpacing: -0.5 },
  displayLgMobile: { fontFamily: fontFamilies.outfitBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.25 },
  headlineLg: { fontFamily: fontFamilies.outfitSemiBold, fontSize: 24, lineHeight: 30, letterSpacing: -0.25 },
  headlineMd: { fontFamily: fontFamilies.outfitSemiBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.15 },
  titleMd: { fontFamily: fontFamilies.outfitSemiBold, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  bodyLg: { fontFamily: fontFamilies.dmSansRegular, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodyMd: { fontFamily: fontFamilies.dmSansRegular, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  bodySm: { fontFamily: fontFamilies.dmSansRegular, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
  labelLg: { fontFamily: fontFamilies.dmSansSemiBold, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  labelMd: { fontFamily: fontFamilies.dmSansSemiBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  labelSm: { fontFamily: fontFamilies.dmSansMedium, fontSize: 11, lineHeight: 14, letterSpacing: 0.25 },
  monoMd: { fontFamily: fontFamilies.monoSemiBold, fontSize: 14, lineHeight: 20, letterSpacing: 0, ...tabular },
  monoSm: { fontFamily: fontFamilies.monoMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0, ...tabular },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

/** Soft ambient shadow: 0 2px 10px rgba(30, 64, 175, 0.05). */
export const shadows = {
  soft: Platform.select<ViewStyle>({
    web: { boxShadow: '0 2px 10px rgba(30, 64, 175, 0.05)' } as ViewStyle,
    default: {
      shadowColor: '#1E40AF',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 1,
    },
  }),
  sm: Platform.select<ViewStyle>({
    web: { boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)' } as ViewStyle,
    default: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
  }),
} as const;

export const motion = {
  stateChange: 100,
  surfaceEnter: 250,
  surfaceExit: 150,
} as const;

/** Mobile canvas width the designs were authored for. */
export const MAX_CONTENT_WIDTH = 480;
