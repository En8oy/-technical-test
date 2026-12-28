/**
 * DESIGN TOKENS, derived from src/config/brand.ts. Don't put brand values here:
 * change the brand file instead. Paper + navigation themes are built from these
 * tokens in paper-theme.ts, so everything (buttons, inputs, tabs, headers) follows.
 */

import { Platform } from 'react-native';

import { brand } from '@/config/brand';
import { lighten, mix, onColor } from '@/lib/color';

const { primary, secondary, success, warning, danger, overrides } = brand.colors;
const primaryDark = lighten(primary, 0.4); // brighter primary reads better on dark backgrounds

const light = {
  primary,
  primaryText: onColor(primary),
  primarySoft: mix(primary, '#FFFFFF', 0.88),
  /** The exact brand blue in both modes, for the logo */
  brand: primary,
  accent: secondary,
  accentText: onColor(secondary),
  text: '#11181C',
  textSecondary: '#60646C',
  textMuted: '#9BA1A6',
  background: '#F6F7F9',
  surface: '#FFFFFF',
  surfaceAlt: '#F0F0F3',
  border: '#E4E6EA',
  success,
  warning,
  danger,
  ...overrides.light,
};

const dark: typeof light = {
  primary: primaryDark,
  primaryText: onColor(primaryDark),
  primarySoft: mix(primary, '#000000', 0.7),
  brand: primary,
  accent: secondary,
  accentText: onColor(secondary),
  text: '#ECEDEE',
  textSecondary: '#B0B4BA',
  textMuted: '#6E757C',
  background: '#0B0B0C',
  surface: '#18191B',
  surfaceAlt: '#212225',
  border: '#2E3135',
  success: lighten(success, 0.2),
  warning: lighten(warning, 0.2),
  danger: lighten(danger, 0.25),
  ...overrides.dark,
};

export const Colors = { light, dark };
export type ThemeColors = typeof light;
export type ThemeColor = keyof ThemeColors;

export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

const r = brand.radius;
export const Radius = { sm: Math.round(r / 2), md: r, lg: Math.round(r * 1.33), xl: r * 2, full: 999 } as const;

/**
 * Motion tokens: every animation uses these so the app feels consistent.
 * Reanimated respects the OS "reduce motion" setting by default (ReduceMotion.System).
 */
export const Motion = {
  fast: 150,
  normal: 250,
  slow: 400,
  /** decorative loops, like the lights on the sign-in screen */
  ambient: 7000,
  /** time to read each rotating message */
  message: 3500,
  /** delay between list items entering */
  stagger: 40,
  /** items after this index enter without extra delay */
  maxStagger: 10,
  spring: { damping: 18, stiffness: 260, mass: 0.6 },
} as const;

export const FontFamily = Platform.select({ web: brand.fonts.web, default: brand.fonts.native });
