import { ProductPurchase } from '@/components/products';
import { catalog } from '@/data/catalog';
import i18n from '@/i18n';
import { makeProduct } from '@/test/products';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

describe('ProductPurchase', () => {
  beforeAll(async () => {
    jest.spyOn(catalog, 'ensureLoaded').mockImplementation(() => {});
    await i18n.changeLanguage('en');
  });

  it('adds the chosen quantity and counts the cart against the stock', async () => {
    await renderWithProviders(<ProductPurchase product={makeProduct({ name: 'NV3', stock: 3 })} />);
    const more = () => screen.getByRole('button', { name: 'One more of NV3' });
    const add = () => screen.getByRole('button', { name: 'Add NV3 to cart' });
    expect(await screen.findByRole('button', { name: 'One less of NV3' })).toBeDisabled();

    await fireEvent.press(more());
    await fireEvent.press(add());
    expect(await screen.findByText('Go to cart (2)')).toBeOnTheScreen();

    // Only one of the three is left: it can be added, but not two
    expect(more()).toBeDisabled();
    expect(screen.getByText('Maximum: 1 more')).toBeOnTheScreen();
    await fireEvent.press(add());
    expect(await screen.findByText('Go to cart (3)')).toBeOnTheScreen();
    expect(add()).toBeDisabled();
    expect(screen.getByText('You have every unit available')).toBeOnTheScreen();
  });
});
