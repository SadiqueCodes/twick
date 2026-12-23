import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  // Brand & Primary
  primary: '#005454',
  onPrimary: '#FFFFFF',
  primaryContainer: '#0D6E6E',
  onPrimaryContainer: '#FFFFFF',

  // Secondary
  secondary: '#476363',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#CAE9E8',
  onSecondaryContainer: '#183535',

  // Semantic
  success: '#0F6B4E',
  onSuccess: '#FFFFFF',
  successContainer: '#D3F4E7',
  onSuccessContainer: '#063D2B',

  warning: '#8C4A00',
  onWarning: '#FFFFFF',
  warningContainer: '#FFE8CC',
  onWarningContainer: '#4D2600',

  sos: '#BE232A',
  sosDark: '#9A0015',
  onSos: '#FFFFFF',

  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#690005',

  // Surfaces
  background: '#F7FAF9',
  surface: '#F7FAF9',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F1F4F3',
  surfaceContainer: '#EBEEEE',
  surfaceContainerHigh: '#E6E9E8',
  surfaceContainerHighest: '#E0E3E2',
  surfaceVariant: '#DAE5E4',

  // Text & Outline
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outline: '#6E7979',
  outlineVariant: '#BEC9C8',
  scrim: 'rgba(24, 28, 28, 0.52)',
} as const;

export const radii = {
  sm: 8,
  default: 14,
  md: 16,
  lg: 20,
  xl: 24,
  full: 9999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  s12: 12,
  md: 16,
  lg: 20,
  xl: 24,
  section: 32,
} as const;

const monoFamily = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const typography: Record<string, TextStyle> = {
  displayMobile: {
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: colors.onSurface,
  },
  headlineMd: {
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
    fontWeight: '700',
    color: colors.onSurface,
  },
  titleLg: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.onSurface,
  },
  titleMd: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.onSurface,
  },
  bodyLg: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    color: colors.onSurface,
  },
  bodyMd: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.onSurface,
  },
  bodySm: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
    fontWeight: '400',
    color: colors.onSurfaceVariant,
  },
  labelLg: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
    fontWeight: '600',
  },
  labelMd: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
    fontWeight: '600',
  },
  monoMd: {
    fontFamily: monoFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    fontFamily: monoFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
  },
  monoLg: {
    fontFamily: monoFamily,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
};

export const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#005454',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  android: {
    elevation: 2,
  },
  default: {},
}) as ViewStyle;
