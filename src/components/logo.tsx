import { Image } from 'expo-image';

import { brand } from '@/config/brand';
import { logo } from '@/config/logo';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  /** Height; the width follows the image */
  size?: number;
  /** Full logo, with the name. Without it, only the symbol */
  withName?: boolean;
  /** For dark or colored backgrounds */
  inverted?: boolean;
};

/** Brand logo. White on dark backgrounds, where its blue can't be read. */
export function Logo({ size = 64, withName, inverted }: Props) {
  const { isDark } = useTheme();
  const { source, ratio } = withName ? logo.full : logo.mark;
  return (
    <Image
      source={source}
      style={{ height: size, width: size * ratio }}
      contentFit="contain"
      tintColor={inverted || isDark ? '#FFFFFF' : undefined}
      accessibilityLabel={brand.name}
    />
  );
}
