import { brand } from '@/config/brand';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/color';

export type NavVariant = 'surface' | 'primary';
export type NavPalette = ReturnType<typeof useNavPalette>;

/** Colors for a navigation bar variant ('primary' = filled with the brand color), derived from theme tokens. */
export function useNavPalette(variant: NavVariant) {
  const { colors } = useTheme();
  if (variant === 'primary') {
    return {
      bg: colors.primary,
      fg: colors.primaryText,
      muted: withAlpha(colors.primaryText, 0.72),
      activeBg: withAlpha(colors.primaryText, 0.16),
      activeFg: colors.primaryText,
      hoverBg: withAlpha(colors.primaryText, 0.08),
      border: 'transparent',
    };
  }
  return {
    bg: colors.surface,
    fg: colors.text,
    muted: colors.textSecondary,
    activeBg: colors.primarySoft,
    activeFg: colors.primary,
    hoverBg: colors.surfaceAlt,
    border: colors.border,
  };
}

export const useSidebarPalette = () => useNavPalette(brand.sidebar.variant);
export const useHeaderPalette = () => useNavPalette(brand.header.variant);
