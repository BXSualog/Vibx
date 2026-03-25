export const darkColors = {
  background: '#0D0D15',
  surface: '#1A1A2E',
  surfaceLight: '#252540',
  primary: '#7B2FBE',
  primaryLight: '#9B4FDE',
  accent: '#E040FB',
  accentBlue: '#40C4FF',
  accentPink: '#FF4081',
  text: '#FFFFFF',
  textSecondary: '#B0B0D0',
  subtext: '#6E6E8E',
  border: '#2A2A4A',
  success: '#4CAF50',
  error: '#FF4081',
  warning: '#FFC107',
  overlay: '#0D0D15',
  glassBackground: '#1A1A2E',
  glassBorder: 'rgba(123, 47, 190, 0.3)',
};

export const lightColors = {
  background: '#F0F0F5',
  surface: '#FFFFFF',
  surfaceLight: '#E8E8ED',
  primary: '#7B2FBE',
  primaryLight: '#9B4FDE',
  accent: '#E040FB',
  accentBlue: '#00B0FF',
  accentPink: '#F50057',
  text: '#1C1C1E',
  textSecondary: '#3A3A3C',
  subtext: '#8E8E93',
  border: '#D1D1D6',
  success: '#34C759',
  error: '#FF3B30',
  warning: '#FFCC00',
  overlay: '#F0F0F5',
  glassBackground: '#FFFFFF',
  glassBorder: 'rgba(123, 47, 190, 0.15)',
};

export const darkGradients = {
  primary: ['#7B2FBE', '#E040FB'] as const,
  dark: ['#0D0D15', '#1A1A2E'] as const,
  playerBg: ['#0D0D15', '#1A1A2E', '#0D0D15'] as const,
  card: ['#1A1A2E', '#252540'] as const,
  accent: ['#E040FB', '#40C4FF'] as const,
  miniPlayer: ['rgba(26, 26, 46, 0.95)', 'rgba(13, 13, 21, 0.98)'] as const,
};

export const lightGradients = {
  primary: ['#7B2FBE', '#E040FB'] as const,
  dark: ['#F0F0F5', '#FFFFFF'] as const,
  playerBg: ['#FFFFFF', '#F0F0F5', '#FFFFFF'] as const,
  card: ['#FFFFFF', '#F5F5F7'] as const,
  accent: ['#E040FB', '#40C4FF'] as const,
  miniPlayer: ['rgba(255, 255, 255, 0.95)', 'rgba(240, 240, 245, 0.98)'] as const,
};

export const ACCENT_PRESETS = {
  purple: {
    name: 'VibX Purple',
    primary: '#7B2FBE',
    primaryLight: '#9B4FDE',
    gradient: ['#7B2FBE', '#E040FB'],
  },
  blue: {
    name: 'Electric Blue',
    primary: '#00B0FF',
    primaryLight: '#40C4FF',
    gradient: ['#00B0FF', '#00E5FF'],
  },
  pink: {
    name: 'Neon Pink',
    primary: '#F50057',
    primaryLight: '#FF4081',
    gradient: ['#F50057', '#FF80AB'],
  },
  teal: {
    name: 'Ocean Teal',
    primary: '#00BFA5',
    primaryLight: '#1DE9B6',
    gradient: ['#00BFA5', '#64FFDA'],
  },
  amber: {
    name: 'Solar Amber',
    primary: '#FFAB00',
    primaryLight: '#FFC400',
    gradient: ['#FFAB00', '#FFE082'],
  },
};

export type AccentKey = keyof typeof ACCENT_PRESETS;

// Spacing, Radius, and FontSize definitions follow below...

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  pill: 999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  xxxl: 34,
};

export const darkShadows = {
  glow: {
    shadowColor: '#7B2FBE',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  },
  accentGlow: {
    shadowColor: '#E040FB',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
};

export const lightShadows = {
  glow: {
    shadowColor: '#7B2FBE',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  accentGlow: {
    shadowColor: '#E040FB',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  card: {
    shadowColor: '#B0B0C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
};

// Aliases for compatibility
export const Colors = darkColors;
export const Gradients = darkGradients;
export const Shadow = darkShadows;

export default {
  Colors,
  Gradients,
  Shadow,
  Spacing,
  Radius,
  FontSize,
};
