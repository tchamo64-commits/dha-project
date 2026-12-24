/**
 * Clean Vitality design tokens — Daily Health Assistant
 * Source: "Clean Vitality Theme Guide" (Health / Nutrition / Sports)
 *
 * Every screen reads colours from `useAppTheme()` so light and dark mode
 * stay consistent across Android, iOS and Web.
 */

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  cardMuted: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  secondary: string;
  secondarySoft: string;
  accent: string;
  accentSoft: string;
  text: string;
  textMuted: string;
  textInverse: string;
  border: string;
  inputBackground: string;
  danger: string;
  dangerSoft: string;
  success: string;
  warning: string;
  warningSoft: string;
  tabBar: string;
  tabBarInactive: string;
  overlay: string;
  shadow: string;
}

const light: ThemeColors = {
  background: '#F7FAF9', // Soft Off-White
  card: '#FFFFFF', // Crisp White
  cardMuted: '#F1F5F4',
  primary: '#10B981', // Emerald Green
  primarySoft: '#D1FAE5',
  onPrimary: '#FFFFFF',
  secondary: '#F97316', // Vibrant Coral-Orange
  secondarySoft: '#FFEDD5',
  accent: '#0EA5E9', // Sky Blue
  accentSoft: '#E0F2FE',
  text: '#0F172A', // Deep Slate
  textMuted: '#5B6B78',
  textInverse: '#FFFFFF',
  border: '#E2E8E6',
  inputBackground: '#FFFFFF',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#10B981',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  tabBar: '#FFFFFF',
  tabBarInactive: '#8A9A96',
  overlay: 'rgba(15, 23, 42, 0.45)',
  shadow: '#0F172A',
};

const dark: ThemeColors = {
  background: '#0F1715', // Deep Charcoal-Teal
  card: '#182421', // Elevated Slate
  cardMuted: '#1F2E2A',
  primary: '#34D399', // Mint Emerald
  primarySoft: '#0E3A2C',
  onPrimary: '#062B20',
  secondary: '#FB923C', // Warm Amber
  secondarySoft: '#432310',
  accent: '#38BDF8', // Bright Cyan
  accentSoft: '#0B2E40',
  text: '#F1F5F9', // Off-White
  textMuted: '#94A3B8',
  textInverse: '#0F1715',
  border: '#24352F',
  inputBackground: '#1F2E2A',
  danger: '#F87171',
  dangerSoft: '#3B1515',
  success: '#34D399',
  warning: '#FBBF24',
  warningSoft: '#3A2A08',
  tabBar: '#182421',
  tabBarInactive: '#7C8F8A',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
};

export const palettes: Record<ThemeMode, ThemeColors> = { light, dark };

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  xxl: 40,
} as const;

/** Big, rounded cards (16–20) per the theme guide. */
export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '800' as const },
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '700' as const },
  h2: { fontSize: 21, lineHeight: 27, fontWeight: '700' as const },
  h3: { fontSize: 17, lineHeight: 23, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  small: { fontSize: 11.5, lineHeight: 16, fontWeight: '500' as const },
  /** Bold, tabular numbers for metrics (BMI, steps, timers). */
  metric: {
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '800' as const,
    fontVariant: ['tabular-nums' as const],
  },
  metricSmall: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '700' as const,
    fontVariant: ['tabular-nums' as const],
  },
};

/** Minimum 44x44 touch targets (NF-010). */
export const TOUCH_TARGET = 44;

export const shadow = (mode: ThemeMode) =>
  mode === 'dark'
    ? {
        shadowColor: '#000000',
        shadowOpacity: 0.4,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
      }
    : {
        shadowColor: '#0F172A',
        shadowOpacity: 0.07,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      };

/** Category colours: health = emerald, sport = orange, hydration/nutrition = sky. */
export const categoryColor = (mode: ThemeMode) => ({
  health: palettes[mode].primary,
  sport: palettes[mode].secondary,
  nutrition: palettes[mode].accent,
  sleep: '#8B5CF6',
});

export const BMI_COLORS: Record<string, { light: string; dark: string }> = {
  Underweight: { light: '#0EA5E9', dark: '#38BDF8' },
  Normal: { light: '#10B981', dark: '#34D399' },
  Overweight: { light: '#F97316', dark: '#FB923C' },
  Obese: { light: '#EF4444', dark: '#F87171' },
};
