import AdminScreen from '@/app/admin';
import { analytics } from '@/data/analytics';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

jest.mock('@/hooks/use-catalog', () => ({
  useCatalog: () => ({ products: [], byId: new Map(), status: 'ready', reload: jest.fn() }),
}));

const drive = { productId: 'a', productName: 'Drive A' };

describe('AdminScreen', () => {
  beforeEach(async () => {
    analytics.setEnabled(true);
    await analytics.clear();
  });

  it('explains how to get data when there is none', async () => {
    await renderWithProviders(<AdminScreen />);
    expect(await screen.findByText(/No activity yet|Aún no hay actividad/)).toBeTruthy();
  });

  it('shows new activity as it happens and clears it after confirming', async () => {
    await renderWithProviders(<AdminScreen />);
    analytics.track({ type: 'product_viewed', ...drive });
    expect(await screen.findByText('Drive A')).toBeTruthy();

    await fireEvent.press(screen.getByText(/^(Clear data|Borrar datos)$/));
    const buttons = await screen.findAllByText(/^(Clear data|Borrar datos)$/);
    await fireEvent.press(buttons[buttons.length - 1]);
    await waitFor(() => expect(screen.queryByText('Drive A')).toBeNull());
  });
});
