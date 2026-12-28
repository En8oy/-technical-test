import { ProductCard } from '@/components/products';
import { catalog } from '@/data/catalog';
import i18n from '@/i18n';
import { makeProduct } from '@/test/products';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

describe('ProductCard', () => {
  beforeAll(async () => {
    jest.spyOn(catalog, 'ensureLoaded').mockImplementation(() => {});
    await i18n.changeLanguage('en');
  });

  it('adds units and stops at the stock limit', async () => {
    await renderWithProviders(<ProductCard product={makeProduct({ name: 'NV3', stock: 2 })} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Add NV3 to cart' }));
    const more = await screen.findByRole('button', { name: 'One more of NV3' });
    await fireEvent.press(more);
    expect(await screen.findByText('2')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'One more of NV3' })).toBeDisabled();
    expect(screen.getByText('Maximum available')).toBeOnTheScreen();
  });

  it('shows sold out products as such and blocks adding them', async () => {
    await renderWithProviders(<ProductCard product={makeProduct({ id: 'gone', stock: 0 })} />);
    expect(await screen.findByRole('button', { name: 'Sold out' })).toBeDisabled();
  });
});
