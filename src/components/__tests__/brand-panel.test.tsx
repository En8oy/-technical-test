import { act } from '@testing-library/react-native';

import { BrandPanel } from '@/components/auth/brand-panel';
import { Motion } from '@/constants/theme';
import i18n from '@/i18n';
import { renderWithProviders, screen } from '@/test/render';

describe('BrandPanel', () => {
  beforeAll(() => i18n.changeLanguage('en'));
  afterEach(() => jest.useRealTimers());

  it('moves on to the next message', async () => {
    await renderWithProviders(<BrandPanel />);
    expect(await screen.findByText('Filter by capacity, form factor and connection')).toBeOnTheScreen();
    expect(await screen.findByText(/Only drives that fit/, {}, { timeout: Motion.message + 1000 })).toBeOnTheScreen();
    await act(async () => {});
  }, 10000);
});
