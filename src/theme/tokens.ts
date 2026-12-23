/**
 * Kinera Physio design tokens.
 * Source of truth: design/kinera_physio_design_system.md
 */

export const colors = {
  accent: '#0D9488',
  success: '#0F766E',
  warning: '#B45309',
  warningContainer: '#FEF3E2',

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
  inverseSurface: '#2F3037',
  inverseOnSurface: '#F1F0FA',
  inversePrimary: '#B8C4FF',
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
  display: '"Outfit", "Noto Sans HK", "PingFang HK", "Microsoft JhengHei", sans-serif',
  headline: '"Outfit", "Noto Sans HK", "PingFang HK", "Microsoft JhengHei", sans-serif',
  title: '"Outfit", "Noto Sans HK", "PingFang HK", "Microsoft JhengHei", sans-serif',
  body: '"DM Sans", "Noto Sans HK", "PingFang HK", "Microsoft JhengHei", sans-serif',
  label: '"DM Sans", "Noto Sans HK", "PingFang HK", "Microsoft JhengHei", sans-serif',
  mono: '"IBM Plex Mono", monospace',
} as const;

export const shadows = {
  clinical: '0 2px 10px rgba(30, 64, 175, 0.05)',
} as const;

export const motion = {
  stateChange: 100,
  surfaceEnter: 250,
  surfaceExit: 150,
} as const;
