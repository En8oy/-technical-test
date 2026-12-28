import { contrast } from '@/lib/color';

import { Colors } from '../theme';

/** WCAG AA for normal text */
const READABLE = 4.5;

describe.each(['light', 'dark'] as const)('%s palette', (mode) => {
  const c = Colors[mode];

  it.each([
    ['primary on the background', c.primary, c.background],
    ['primary on cards', c.primary, c.surface],
    ['primary on its soft tint', c.primary, c.primarySoft],
    ['text on primary', c.primaryText, c.primary],
    ['text on the accent', c.accentText, c.accent],
    ['accent on the brand color', c.accent, c.brand],
  ])('%s is readable', (_, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(READABLE);
  });
});
