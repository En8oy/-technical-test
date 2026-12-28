import CartScreen from '@/app/(tabs)/cart';
import i18n from '@/i18n';
import { celebrate } from '@/lib/celebrate';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

const mockPlaceOrder = jest.fn();
const mockLines = [{ id: 'a', name: 'NV3', price: 100, qty: 1 }];

jest.mock('@/lib/celebrate', () => ({ celebrate: jest.fn() }));
jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), router: { push: jest.fn() } }));
jest.mock('@/components/products', () => ({ CartLineRow: () => null, CartUpgrade: () => null, PayButton: () => null }));
jest.mock('@/hooks/use-cart', () => ({
  useCart: () => ({ lines: mockLines, count: 1, subtotal: 100, placeOrder: mockPlaceOrder }),
}));

it('celebrates only when the order is placed', async () => {
  await i18n.changeLanguage('en');
  await renderWithProviders(<CartScreen />);
  const checkout = await screen.findByText(i18n.t('cart.checkout'));
  expect(celebrate).not.toHaveBeenCalled();
  await fireEvent.press(checkout);
  expect(mockPlaceOrder).toHaveBeenCalledWith(mockLines);
  expect(celebrate).toHaveBeenCalledTimes(1);
});
